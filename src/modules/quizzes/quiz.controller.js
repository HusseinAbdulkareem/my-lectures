const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const quizService = require("./quiz.service");

const createQuiz = catchAsync(async (req, res) => {
  const quiz = await quizService.createQuiz(req.body, req.user);

  return new ApiResponse(201, quiz, "Quiz created successfully").send(res);
});

const getQuizzes = catchAsync(async (req, res) => {
  const { results, meta } = await quizService.listQuizzes(req.query, req.user);

  return new ApiResponse(200, results, "Quizzes retrieved successfully", meta).send(res);
});

const getQuiz = catchAsync(async (req, res) => {
  const quiz = await quizService.getQuizById(req.params.id, req.user);

  return new ApiResponse(200, quiz, "Quiz retrieved successfully").send(res);
});

const updateQuiz = catchAsync(async (req, res) => {
  const quiz = await quizService.updateQuiz(req.params.id, req.body, req.user);

  return new ApiResponse(200, quiz, "Quiz updated successfully").send(res);
});

const deleteQuiz = catchAsync(async (req, res) => {
  await quizService.deleteQuiz(req.params.id, req.user);

  return new ApiResponse(200, null, "Quiz deleted successfully").send(res);
});

module.exports = { createQuiz, getQuizzes, getQuiz, updateQuiz, deleteQuiz };
