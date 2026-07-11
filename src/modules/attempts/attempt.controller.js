const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const attemptService = require("./attempt.service");

const startAttempt = catchAsync(async (req, res) => {
  const attempt = await attemptService.startAttempt(req.body.quiz, req.user.id);

  return new ApiResponse(201, attempt, "Attempt started successfully").send(res);
});

const submitAttempt = catchAsync(async (req, res) => {
  await attemptService.submitAttempt(req.params.id, req.user.id, req.body.answers);
  const result = await attemptService.getAttemptResult(req.params.id, req.user);

  return new ApiResponse(200, result, "Attempt submitted successfully").send(res);
});

const getAttempts = catchAsync(async (req, res) => {
  const { results, meta } = await attemptService.listAttempts(req.query, req.user);

  return new ApiResponse(200, results, "Attempts retrieved successfully", meta).send(res);
});

const getAttempt = catchAsync(async (req, res) => {
  const result = await attemptService.getAttemptResult(req.params.id, req.user);

  return new ApiResponse(200, result, "Attempt retrieved successfully").send(res);
});

module.exports = { startAttempt, submitAttempt, getAttempts, getAttempt };
