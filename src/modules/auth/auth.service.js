const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const User = require("../users/user.model");
const RefreshToken = require("./auth.model");
const roleService = require("./role.service");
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

const register = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw ApiError.conflict("A user with this email already exists");
  }

  const defaultRole = await roleService.getRoleByName("student");

  const user = await User.create({ name, email, password, role: defaultRole._id });
  await user.populate("role");

  const tokens = await buildAuthTokens(user);

  return { user, tokens };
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
