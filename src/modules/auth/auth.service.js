const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const User = require("../users/user.model");
const Student = require("../students/student.model");
const { getStudentProfileByUserId } = require("../students/student.service");
const Stage = require("../stages/stage.model");
const Role = require("./role.model");
const RefreshToken = require("./auth.model");
const ApiError = require("../../utils/ApiError");
const { PLATFORMS } = require("./auth.constants");

// ---------------------------------------------------------------------------
// Session architecture
// ---------------------------------------------------------------------------
// Dashboard and mobile logins are entirely separate session types, tracked
// on the same RefreshToken model via `platform`:
//
// - Dashboard: refresh token lives JWT_DASHBOARD_REFRESH_EXPIRES_HOURS
//   (24h default). Disable/delete/password-change/logout invalidate every
//   dashboard session *immediately* — not at next token expiry — because
//   `authenticate` re-checks the account's live isActive/existence and
//   dashboardSessionVersion on every single request (see middleware/auth.js).
// - Mobile: refresh token lives JWT_MOBILE_REFRESH_EXPIRES_DAYS (365h
//   default) and is rotated + pushed forward on every silent refresh, so a
//   session never dies from time alone. Only manual logout, disable/delete,
//   or a login from another mobile device end it — the latter by bumping
//   mobileSessionVersion and revoking every other mobile refresh token in
//   one atomic step, at login time.
//
// The two are fully independent: a dashboard action never touches
// mobileSessionVersion or mobile RefreshToken rows, and vice versa.
// ---------------------------------------------------------------------------

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const sessionVersionField = (platform) =>
  platform === PLATFORMS.DASHBOARD ? "dashboardSessionVersion" : "mobileSessionVersion";

const refreshExpiryMs = (platform) =>
  platform === PLATFORMS.DASHBOARD
    ? Number(process.env.JWT_DASHBOARD_REFRESH_EXPIRES_HOURS) * 60 * 60 * 1000
    : Number(process.env.JWT_MOBILE_REFRESH_EXPIRES_DAYS) * 24 * 60 * 60 * 1000;

const generateAccessToken = (user, platform) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role.name,
      permissions: user.role.permissions,
      platform,
      sv: user[sessionVersionField(platform)],
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN }
  );
};

const generateRefreshToken = async (userId, platform, deviceId) => {
  const token = crypto.randomBytes(40).toString("hex");
  const expiresAt = new Date(Date.now() + refreshExpiryMs(platform));

  await RefreshToken.create({
    user: userId,
    tokenHash: hashToken(token),
    platform,
    deviceId: deviceId || null,
    expiresAt,
  });

  return token;
};

const buildAuthTokens = async (user, platform, deviceId) => {
  const accessToken = generateAccessToken(user, platform);
  const refreshToken = await generateRefreshToken(user._id, platform, deviceId);

  return { accessToken, refreshToken };
};

// Students are never created by an admin/Dashboard call — this is the one
// place a Student profile comes into existence. User + Student + the
// Student->Stage link are created atomically: either all three exist or
// none do.
const runInTransaction = async (callback) => {
  const session = await mongoose.startSession();
  let result;

  try {
    await session.withTransaction(async () => {
      result = await callback(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
};

const toBilingualName = (name) => (typeof name === "string" ? { ar: name, en: name } : name);

// Registration is mobile-only by business rule (students self-register from
// the mobile app — see the Student architecture) — the platform is never a
// client-supplied value here.
const register = async ({ name, email, password, stageId, deviceId }) => {
  try {
    const { userId } = await runInTransaction(async (session) => {
      const existingUser = await User.exists({ email }).session(session);

      if (existingUser) {
        throw ApiError.conflict("A user with this email already exists");
      }

      const stage = await Stage.findById(stageId).session(session);

      if (!stage || stage.isDeleted) {
        throw ApiError.badRequest("Selected stage does not exist");
      }

      if (!stage.isActive) {
        throw ApiError.badRequest("Selected stage is not active");
      }

      if (!stage.isVisible) {
        throw ApiError.badRequest("Selected stage is not available");
      }

      const studentRole = await Role.findOne({ name: "student" }).session(session);

      if (!studentRole) {
        throw ApiError.internal("The student role is not configured");
      }

      const [user] = await User.create([{ name, email, password, role: studentRole._id }], { session });

      const [student] = await Student.create(
        [
          {
            user: user._id,
            name: toBilingualName(name),
            stage: stage._id,
            createdBy: user._id,
            updatedBy: user._id,
          },
        ],
        { session }
      );

      return { userId: user._id, studentId: student._id };
    });

    const user = await User.findById(userId).populate("role");
    // studentId is only used above to create the transaction result — the
    // actual lookup goes through the same shared helper login/refresh/getMe
    // use, so all four return an identical Student+Stage shape.
    const student = await getStudentProfileByUserId(userId);
    const tokens = await buildAuthTokens(user, PLATFORMS.MOBILE, deviceId);

    return { user, student, tokens };
  } catch (error) {
    if (error?.code === 11000 && error?.keyPattern?.email) {
      throw ApiError.conflict("A user with this email already exists");
    }

    throw error;
  }
};

const login = async ({ email, password, platform, deviceId }) => {
  const user = await User.findOne({ email }).select("+password").populate("role");

  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  if (!user.isActive) {
    throw ApiError.forbidden("This account has been deactivated");
  }

  // Platform-based role enforcement — the mobile app is student-only, the
  // dashboard is admin/doctor-only. Checked before any token generation or
  // session creation below, so a rejected login never touches RefreshToken
  // or *SessionVersion.
  if (platform === PLATFORMS.MOBILE && user.role.name !== "student") {
    throw ApiError.forbidden("Only students can sign in to the mobile application.");
  }

  if (platform === PLATFORMS.DASHBOARD && user.role.name === "student") {
    throw ApiError.forbidden("Students cannot sign in to the dashboard.");
  }

  if (platform === PLATFORMS.MOBILE) {
    // A new mobile login invalidates every previous mobile session in one
    // atomic step: the version bump kills any still-valid access token from
    // another device on its very next request, and revoking the refresh
    // tokens blocks any future silent-refresh attempt from it too. That
    // other device gets 401 "Session expired" (see middleware/auth.js).
    await RefreshToken.updateMany({ user: user._id, platform: PLATFORMS.MOBILE, revoked: false }, { revoked: true });

    const updated = await User.findByIdAndUpdate(
      user._id,
      { $inc: { mobileSessionVersion: 1 } },
      { new: true }
    ).select("mobileSessionVersion");
    user.mobileSessionVersion = updated.mobileSessionVersion;
  }

  const tokens = await buildAuthTokens(user, platform, deviceId);

  // Student is the only role with a linked profile — Admin/Doctor keep
  // their existing response shape unchanged (student stays undefined, so
  // it's dropped from the JSON entirely rather than sent as an extra key).
  const student = user.role.name === "student" ? await getStudentProfileByUserId(user._id) : undefined;

  return { user, student, tokens };
};

const refresh = async (refreshToken) => {
  const tokenHash = hashToken(refreshToken);
  const storedToken = await RefreshToken.findOne({ tokenHash, revoked: false });

  if (!storedToken || storedToken.expiresAt < new Date()) {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  const user = await User.findById(storedToken.user).populate("role");

  if (!user || !user.isActive) {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  storedToken.revoked = true;
  await storedToken.save();

  // Platform and device identity carry over from the token being refreshed
  // — never re-derived from client input, so a refresh call can't switch a
  // session's platform.
  const tokens = await buildAuthTokens(user, storedToken.platform, storedToken.deviceId);

  // Same Student+Stage shape as login/register — undefined (and therefore
  // absent from the JSON) for any non-student session.
  const student = user.role.name === "student" ? await getStudentProfileByUserId(user._id) : undefined;

  return { user, student, tokens };
};

const logout = async (refreshToken) => {
  const tokenHash = hashToken(refreshToken);

  // Only a currently active session may trigger a logout — an expired,
  // already-revoked, rotated-away-from, or previously-logged-out token must
  // never be accepted here. Without this filter, any refresh token the
  // account ever held (however old) could be replayed forever to force a
  // logout on demand. A token that fails this check gets 401 "Session
  // expired" and touches nothing: no revocation, no session-version bump —
  // current sessions are never invalidated by a historical token.
  const storedToken = await RefreshToken.findOne({
    tokenHash,
    revoked: false,
    expiresAt: { $gt: new Date() },
  });

  if (!storedToken) {
    throw ApiError.unauthorized("Session expired");
  }

  // Logging out invalidates every session of that same platform for this
  // account immediately — not just this one refresh token — including
  // already-issued access tokens, via the version bump. Dashboard and
  // mobile logout never affect each other's sessions.
  await RefreshToken.updateMany(
    { user: storedToken.user, platform: storedToken.platform, revoked: false },
    { revoked: true }
  );
  await User.findByIdAndUpdate(storedToken.user, {
    $inc: { [sessionVersionField(storedToken.platform)]: 1 },
  });
};

module.exports = { register, login, refresh, logout };
