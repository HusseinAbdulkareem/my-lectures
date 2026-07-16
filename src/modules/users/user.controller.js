const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const userService = require("./user.service");
const { getStudentProfileByUserId } = require("../students/student.service");

const getMe = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.user.id);

  // Admin/Doctor keep the exact previous response (data === the user doc).
  // Student additionally gets its linked Student+Stage profile merged in —
  // same shape login/refresh/register return — so the mobile app can
  // recover its Stage context on any authenticated request, not just at
  // login. Never resolved from a client-supplied id, only req.user.id.
  if (user.role?.name !== "student") {
    return new ApiResponse(200, user, "Profile retrieved successfully").send(res);
  }

  const student = await getStudentProfileByUserId(user._id);

  return new ApiResponse(200, { ...user.toJSON(), student }, "Profile retrieved successfully").send(res);
});

module.exports = { getMe };
