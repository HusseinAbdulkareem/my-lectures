const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const userService = require("./user.service");

const getMe = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.user.id);

  return new ApiResponse(200, user, "Profile retrieved successfully").send(res);
});

module.exports = { getMe };
