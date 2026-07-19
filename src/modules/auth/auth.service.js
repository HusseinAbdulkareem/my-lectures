const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const { prisma } = require("../../config/prisma");
const { hashPassword, verifyPassword } = require("../../utils/password");
const { getStudentProfileByUserId } = require("../students/student.service");
const ApiError = require("../../utils/ApiError");
const { serialize } = require("../../utils/serialize");
const { USER_MANIFEST } = require("../../utils/serializeManifests");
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
      sub: user.id,
      role: user.role.name,
      permissions: user.role.permissions,
      platform,
      sv: user[sessionVersionField(platform)],
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN }
  );
};

const generateRefreshToken = async (userId, platform, deviceId, client = prisma) => {
  const token = crypto.randomBytes(40).toString("hex");
  const expiresAt = new Date(Date.now() + refreshExpiryMs(platform));

  await client.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      platform,
      deviceId: deviceId || null,
      expiresAt,
    },
  });

  return token;
};

const buildAuthTokens = async (user, platform, deviceId, client = prisma) => {
  const accessToken = generateAccessToken(user, platform);
  const refreshToken = await generateRefreshToken(user.id, platform, deviceId, client);

  return { accessToken, refreshToken };
};

const toBilingualName = (name) => (typeof name === "string" ? { ar: name, en: name } : name);

// Registration is mobile-only by business rule (students self-register from
// the mobile app — see the Student architecture) — the platform is never a
// client-supplied value here.
const register = async ({ name, email, password, stageId, deviceId }) => {
  try {
    const userId = await prisma.$transaction(async (tx) => {
      const existingUser = await tx.user.count({ where: { email } });

      if (existingUser > 0) {
        throw ApiError.conflict("A user with this email already exists");
      }

      const stage = await tx.stage.findUnique({ where: { id: stageId } });

      if (!stage || stage.isDeleted) {
        throw ApiError.badRequest("Selected stage does not exist");
      }

      if (!stage.isActive) {
        throw ApiError.badRequest("Selected stage is not active");
      }

      if (!stage.isVisible) {
        throw ApiError.badRequest("Selected stage is not available");
      }

      const studentRole = await tx.role.findUnique({ where: { name: "student" } });

      if (!studentRole) {
        throw ApiError.internal("The student role is not configured");
      }

      const passwordHash = await hashPassword(password);
      const user = await tx.user.create({
        data: { name, email, password: passwordHash, roleId: studentRole.id },
      });

      const bilingualName = toBilingualName(name);
      await tx.student.create({
        data: {
          userId: user.id,
          nameAr: bilingualName.ar,
          nameEn: bilingualName.en,
          stageId: stage.id,
          createdBy: user.id,
          updatedBy: user.id,
        },
      });

      return user.id;
    });

    const user = await prisma.user.findUnique({ where: { id: userId }, include: { role: true } });
    // The actual lookup goes through the same shared helper login/refresh/getMe
    // use, so all four return an identical Student+Stage shape.
    const student = await getStudentProfileByUserId(userId);
    const tokens = await buildAuthTokens(user, PLATFORMS.MOBILE, deviceId);

    return { user: serialize(user, USER_MANIFEST), student, tokens };
  } catch (error) {
    if (error?.code === "P2002" && error?.meta?.target?.includes("email")) {
      throw ApiError.conflict("A user with this email already exists");
    }

    throw error;
  }
};

const login = async ({ email, password, platform, deviceId }) => {
  const user = await prisma.user.findFirst({
    where: { email },
    include: { role: true },
    omit: { password: false },
  });

  if (!user || !(await verifyPassword(password, user.password))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  // The hash was only fetched to verify the password above — never let it
  // reach the response. omit: { password: false } was a per-query override
  // of the client-level default; nothing past this point should still be
  // able to see it.
  delete user.password;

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
    // Wrapped in a transaction (behavior hardening vs. the old Mongo code,
    // which ran these two writes unwrapped) so a crash between them can
    // never leave revocation and the version bump out of sync.
    const updated = await prisma.$transaction(async (tx) => {
      await tx.refreshToken.updateMany({
        where: { userId: user.id, platform: PLATFORMS.MOBILE, revoked: false },
        data: { revoked: true },
      });

      return tx.user.update({
        where: { id: user.id },
        data: { mobileSessionVersion: { increment: 1 } },
        select: { mobileSessionVersion: true },
      });
    });

    user.mobileSessionVersion = updated.mobileSessionVersion;
  }

  const tokens = await buildAuthTokens(user, platform, deviceId);

  // Student is the only role with a linked profile — Admin/Doctor keep
  // their existing response shape unchanged (student stays undefined, so
  // it's dropped from the JSON entirely rather than sent as an extra key).
  const student = user.role.name === "student" ? await getStudentProfileByUserId(user.id) : undefined;

  const { serialize } = require("../../utils/serialize");
  const { USER_MANIFEST } = require("../../utils/serializeManifests");

  return { user: serialize(user, USER_MANIFEST), student, tokens };
};

const refresh = async (refreshToken) => {
  const tokenHash = hashToken(refreshToken);
  const storedToken = await prisma.refreshToken.findFirst({ where: { tokenHash, revoked: false } });

  if (!storedToken || storedToken.expiresAt < new Date()) {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  const user = await prisma.user.findUnique({ where: { id: storedToken.userId }, include: { role: true } });

  if (!user || !user.isActive) {
    throw ApiError.unauthorized("Invalid or expired refresh token");
  }

  await prisma.refreshToken.update({ where: { id: storedToken.id }, data: { revoked: true } });

  // Platform and device identity carry over from the token being refreshed
  // — never re-derived from client input, so a refresh call can't switch a
  // session's platform.
  const tokens = await buildAuthTokens(user, storedToken.platform, storedToken.deviceId);

  // Same Student+Stage shape as login/register — undefined (and therefore
  // absent from the JSON) for any non-student session.
  const student = user.role.name === "student" ? await getStudentProfileByUserId(user.id) : undefined;

  const { serialize } = require("../../utils/serialize");
  const { USER_MANIFEST } = require("../../utils/serializeManifests");

  return { user: serialize(user, USER_MANIFEST), student, tokens };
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
  const storedToken = await prisma.refreshToken.findFirst({
    where: { tokenHash, revoked: false, expiresAt: { gt: new Date() } },
  });

  if (!storedToken) {
    throw ApiError.unauthorized("Session expired");
  }

  // Logging out invalidates every session of that same platform for this
  // account immediately — not just this one refresh token — including
  // already-issued access tokens, via the version bump. Dashboard and
  // mobile logout never affect each other's sessions. Wrapped in a
  // transaction (behavior hardening vs. the old Mongo code) so the
  // revocation and version bump can never land out of sync.
  await prisma.$transaction(async (tx) => {
    await tx.refreshToken.updateMany({
      where: { userId: storedToken.userId, platform: storedToken.platform, revoked: false },
      data: { revoked: true },
    });

    await tx.user.update({
      where: { id: storedToken.userId },
      data: { [sessionVersionField(storedToken.platform)]: { increment: 1 } },
    });
  });
};

module.exports = { register, login, refresh, logout };
