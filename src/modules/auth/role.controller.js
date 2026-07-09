const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const roleService = require("./role.service");

const getRoles = catchAsync(async (req, res) => {
  const roles = await roleService.listRoles();

  return new ApiResponse(200, roles, "Roles retrieved successfully").send(res);
});

module.exports = { getRoles };
