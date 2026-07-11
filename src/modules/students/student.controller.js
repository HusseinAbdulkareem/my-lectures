const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const studentService = require("./student.service");

const createStudent = catchAsync(async (req, res) => {
  const student = await studentService.createStudent(req.body, req.user.id);

  return new ApiResponse(201, student, "Student created successfully").send(res);
});

const getStudents = catchAsync(async (req, res) => {
  const { results, meta } = await studentService.listStudents(req.query);

  return new ApiResponse(200, results, "Students retrieved successfully", meta).send(res);
});

const getStudent = catchAsync(async (req, res) => {
  const student = await studentService.getStudentById(req.params.id);

  return new ApiResponse(200, student, "Student retrieved successfully").send(res);
});

const updateStudent = catchAsync(async (req, res) => {
  const student = await studentService.updateStudent(req.params.id, req.body, req.user.id);

  return new ApiResponse(200, student, "Student updated successfully").send(res);
});

const deleteStudent = catchAsync(async (req, res) => {
  await studentService.deleteStudent(req.params.id, req.user.id);

  return new ApiResponse(200, null, "Student deleted successfully").send(res);
});

module.exports = { createStudent, getStudents, getStudent, updateStudent, deleteStudent };
