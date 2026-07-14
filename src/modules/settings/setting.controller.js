const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const settingService = require("./setting.service");

const getSettings = catchAsync(async (req, res) => {
  const settings = await settingService.listSettings();

  return new ApiResponse(200, settings, "Settings retrieved successfully").send(res);
});

const updateSetting = catchAsync(async (req, res) => {
  const setting = await settingService.updateSetting(req.params.key, req.body.value, req.user);

  return new ApiResponse(200, setting, "Setting updated successfully").send(res);
});

module.exports = { getSettings, updateSetting };
