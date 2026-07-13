const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const doctorService = require("./doctor.service");

const createDoctor = catchAsync(async (req, res) => {
  const doctor = await doctorService.createDoctor(req.body, req.user);

  return new ApiResponse(201, doctor, "Doctor created successfully").send(res);
});

const getDoctors = catchAsync(async (req, res) => {
  const { results, meta } = await doctorService.listDoctors(req.query, req.user);

  return new ApiResponse(200, results, "Doctors retrieved successfully", meta).send(res);
});

const getDoctor = catchAsync(async (req, res) => {
  const doctor = await doctorService.getDoctorById(req.params.id, req.user);

  return new ApiResponse(200, doctor, "Doctor retrieved successfully").send(res);
});

const updateDoctor = catchAsync(async (req, res) => {
  const doctor = await doctorService.updateDoctor(req.params.id, req.body, req.user);

  return new ApiResponse(200, doctor, "Doctor updated successfully").send(res);
});

const deleteDoctor = catchAsync(async (req, res) => {
  await doctorService.deleteDoctor(req.params.id, req.user);

  return new ApiResponse(200, null, "Doctor deleted successfully").send(res);
});

module.exports = { createDoctor, getDoctors, getDoctor, updateDoctor, deleteDoctor };
