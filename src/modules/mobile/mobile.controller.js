const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const mobileService = require("./mobile.service");

const getMobileConfig = catchAsync(async (req, res) => {
  const config = await mobileService.getMobileConfig();

  return new ApiResponse(200, config, "Mobile configuration retrieved successfully").send(res);
});

module.exports = { getMobileConfig };
