const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const { PERMISSIONS } = require("../auth/role.constants");
const questionService = require("./question.service");

const hasManagePermission = (req) => req.user.permissions.includes(PERMISSIONS.MANAGE_CONTENT);

const createQuestion = catchAsync(async (req, res) => {
  const question = await questionService.createQuestion(req.body, req.user);

  return new ApiResponse(201, question, "Question created successfully").send(res);
});

const getQuestions = catchAsync(async (req, res) => {
  const { results, meta } = await questionService.listQuestions(req.query, req.user, {
    includeAnswerKey: hasManagePermission(req),
  });

  return new ApiResponse(200, results, "Questions retrieved successfully", meta).send(res);
});

const getQuestion = catchAsync(async (req, res) => {
  const question = await questionService.getQuestionById(req.params.id, req.user, {
    includeAnswerKey: hasManagePermission(req),
  });

  return new ApiResponse(200, question, "Question retrieved successfully").send(res);
});

const updateQuestion = catchAsync(async (req, res) => {
  const question = await questionService.updateQuestion(req.params.id, req.body, req.user);

  return new ApiResponse(200, question, "Question updated successfully").send(res);
});

const deleteQuestion = catchAsync(async (req, res) => {
  await questionService.deleteQuestion(req.params.id, req.user);

  return new ApiResponse(200, null, "Question deleted successfully").send(res);
});

module.exports = { createQuestion, getQuestions, getQuestion, updateQuestion, deleteQuestion };
