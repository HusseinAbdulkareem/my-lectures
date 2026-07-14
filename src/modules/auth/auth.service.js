const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const User = require("../users/user.model");
const Student = require("../students/student.model");
const Stage = require("../stages/stage.model");
const Role = require("./role.model");
const RefreshToken = require("./auth.model");
const ApiError = require("../../utils/ApiError");

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const generateAccessToken = (user) => {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role.name,
      permissions: user.role.permissions,
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN }
  );
};

const generateRefreshToken = async (userId) => {
  const token = crypto.randomBytes(40).toString("hex");
  const expiresAt = new Date(
    Date.now() + Number(process.env.JWT_REFRESH_EXPIRES_DAYS) * 24 * 60 * 60 * 1000
  );

  await RefreshToken.create({
    user: userId,
    tokenHash: hashToken(token),
    expiresAt,
  });

  return token;
};

const buildAuthTokens = async (user) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = await generateRefreshToken(user._id);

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

const register = async ({ name, email, password, stageId }) => {
  try {
    const { userId, studentId } = await runInTransaction(async (session) => {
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
    const student = await Student.findById(studentId).populate("stage");
    const tokens = await buildAuthTokens(user);

    return { user, student, tokens };
  } catch (error) {
    if (error?.code === 11000 && error?.keyPattern?.email) {
      throw ApiError.conflict("A user with this email already exists");
    }

    throw error;
  }
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password").populate("role");

  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized("Invalid email or password");
  }

  if (!user.isActive) {
    throw ApiError.forbidden("This account has been deactivated");
  }

  const tokens = await buildAuthTokens(user);

  return { user, tokens };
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

  const tokens = await buildAuthTokens(user);

  return { user, tokens };
};

const logout = async (refreshToken) => {
  const tokenHash = hashToken(refreshToken);
  await RefreshToken.updateOne({ tokenHash }, { revoked: true });
};

module.exports = { register, login, refresh, logout };
