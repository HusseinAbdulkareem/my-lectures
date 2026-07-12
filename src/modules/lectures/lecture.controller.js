const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const lectureService = require("./lecture.service");

const createLecture = catchAsync(async (req, res) => {
  const lecture = await lectureService.createLecture(req.body, req.user);

  return new ApiResponse(201, lecture, "Lecture created successfully").send(res);
});

const getLectures = catchAsync(async (req, res) => {
  const { results, meta } = await lectureService.listLectures(req.query, req.user);

  return new ApiResponse(200, results, "Lectures retrieved successfully", meta).send(res);
});

const getLecture = catchAsync(async (req, res) => {
  const lecture = await lectureService.getLectureById(req.params.id, req.user);

  return new ApiResponse(200, lecture, "Lecture retrieved successfully").send(res);
});

const updateLecture = catchAsync(async (req, res) => {
  const lecture = await lectureService.updateLecture(req.params.id, req.body, req.user);

  return new ApiResponse(200, lecture, "Lecture updated successfully").send(res);
});

const deleteLecture = catchAsync(async (req, res) => {
  await lectureService.deleteLecture(req.params.id, req.user);

  return new ApiResponse(200, null, "Lecture deleted successfully").send(res);
});

module.exports = { createLecture, getLectures, getLecture, updateLecture, deleteLecture };
