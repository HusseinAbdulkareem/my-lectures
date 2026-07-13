const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const subjectService = require("./subject.service");

const createSubject = catchAsync(async (req, res) => {
  const subject = await subjectService.createSubject(req.body, req.user.id);

  return new ApiResponse(201, subject, "Subject created successfully").send(res);
});

const getSubjects = catchAsync(async (req, res) => {
  const { results, meta } = await subjectService.listSubjects(req.query, req.user);

  return new ApiResponse(200, results, "Subjects retrieved successfully", meta).send(res);
});

const getSubject = catchAsync(async (req, res) => {
  const subject = await subjectService.getSubjectById(req.params.id, req.user);

  return new ApiResponse(200, subject, "Subject retrieved successfully").send(res);
});

const updateSubject = catchAsync(async (req, res) => {
  const subject = await subjectService.updateSubject(req.params.id, req.body, req.user.id);

  return new ApiResponse(200, subject, "Subject updated successfully").send(res);
});

const deleteSubject = catchAsync(async (req, res) => {
  await subjectService.deleteSubject(req.params.id, req.user.id);

  return new ApiResponse(200, null, "Subject deleted successfully").send(res);
});

module.exports = { createSubject, getSubjects, getSubject, updateSubject, deleteSubject };
