const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const stageService = require("./stage.service");

const createStage = catchAsync(async (req, res) => {
  const stage = await stageService.createStage(req.body, req.user.id);

  return new ApiResponse(201, stage, "Stage created successfully").send(res);
});

const getStages = catchAsync(async (req, res) => {
  const { results, meta } = await stageService.listStages(req.query, req.user);

  return new ApiResponse(200, results, "Stages retrieved successfully", meta).send(res);
});

const getStage = catchAsync(async (req, res) => {
  const stage = await stageService.getStageById(req.params.id, req.user);

  return new ApiResponse(200, stage, "Stage retrieved successfully").send(res);
});

const updateStage = catchAsync(async (req, res) => {
  const stage = await stageService.updateStage(req.params.id, req.body, req.user.id);

  return new ApiResponse(200, stage, "Stage updated successfully").send(res);
});

const deleteStage = catchAsync(async (req, res) => {
  await stageService.deleteStage(req.params.id, req.user.id);

  return new ApiResponse(200, null, "Stage deleted successfully").send(res);
});

module.exports = { createStage, getStages, getStage, updateStage, deleteStage };
