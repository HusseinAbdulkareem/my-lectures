const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const ApiError = require("../../utils/ApiError");
const uploadService = require("./upload.service");

const uploadFile = catchAsync(async (req, res) => {
  if (!req.file) {
    throw ApiError.badRequest("No file provided");
  }

  const upload = await uploadService.uploadFile(
    req.file,
    { category: req.body.category, assignmentId: req.body.assignmentId },
    req.user
  );

  return new ApiResponse(201, upload, "File uploaded successfully").send(res);
});

const getUploads = catchAsync(async (req, res) => {
  const { results, meta } = await uploadService.listUploads(req.query, req.user);

  return new ApiResponse(200, results, "Uploads retrieved successfully", meta).send(res);
});

const getUpload = catchAsync(async (req, res) => {
  const upload = await uploadService.getUploadById(req.params.id, req.user);

  return new ApiResponse(200, upload, "Upload retrieved successfully").send(res);
});

const deleteUpload = catchAsync(async (req, res) => {
  await uploadService.deleteUpload(req.params.id, req.user);

  return new ApiResponse(200, null, "Upload deleted successfully").send(res);
});

module.exports = { uploadFile, getUploads, getUpload, deleteUpload };
