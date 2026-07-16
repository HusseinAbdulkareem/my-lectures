const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const authService = require("./auth.service");

const register = catchAsync(async (req, res) => {
  const { user, student, tokens } = await authService.register(req.body);

  return new ApiResponse(201, { user, student, ...tokens }, "Registration successful").send(res);
});

const login = catchAsync(async (req, res) => {
  const { user, student, tokens } = await authService.login(req.body);

  return new ApiResponse(200, { user, student, ...tokens }, "Login successful").send(res);
});

const refresh = catchAsync(async (req, res) => {
  const { user, student, tokens } = await authService.refresh(req.body.refreshToken);

  return new ApiResponse(200, { user, student, ...tokens }, "Token refreshed successfully").send(res);
});

const logout = catchAsync(async (req, res) => {
  await authService.logout(req.body.refreshToken);

  return new ApiResponse(200, null, "Logout successful").send(res);
});

module.exports = { register, login, refresh, logout };
