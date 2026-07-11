const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const notificationService = require("./notification.service");

const createNotification = catchAsync(async (req, res) => {
  const notification = await notificationService.createNotification(req.body, req.user.id);

  return new ApiResponse(201, notification, "Notification created successfully").send(res);
});

const getNotifications = catchAsync(async (req, res) => {
  const { results, meta } = await notificationService.listNotifications(req.query, req.user);

  return new ApiResponse(200, results, "Notifications retrieved successfully", meta).send(res);
});

const getNotification = catchAsync(async (req, res) => {
  const notification = await notificationService.getNotificationById(req.params.id, req.user);

  return new ApiResponse(200, notification, "Notification retrieved successfully").send(res);
});

const updateNotification = catchAsync(async (req, res) => {
  const notification = await notificationService.updateNotification(req.params.id, req.body, req.user.id);

  return new ApiResponse(200, notification, "Notification updated successfully").send(res);
});

const deleteNotification = catchAsync(async (req, res) => {
  await notificationService.deleteNotification(req.params.id, req.user.id);

  return new ApiResponse(200, null, "Notification deleted successfully").send(res);
});

module.exports = {
  createNotification,
  getNotifications,
  getNotification,
  updateNotification,
  deleteNotification,
};
