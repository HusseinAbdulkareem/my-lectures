const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const subscriptionService = require("./subscription.service");

const createSubscription = catchAsync(async (req, res) => {
  const subscription = await subscriptionService.createSubscription(req.body, req.user.id);

  return new ApiResponse(201, subscription, "Subscription created successfully").send(res);
});

const getSubscriptions = catchAsync(async (req, res) => {
  const { results, meta } = await subscriptionService.listSubscriptions(req.query, req.user);

  return new ApiResponse(200, results, "Subscriptions retrieved successfully", meta).send(res);
});

const getSubscription = catchAsync(async (req, res) => {
  const subscription = await subscriptionService.getSubscriptionById(req.params.id, req.user);

  return new ApiResponse(200, subscription, "Subscription retrieved successfully").send(res);
});

const updateSubscription = catchAsync(async (req, res) => {
  const subscription = await subscriptionService.updateSubscription(req.params.id, req.body, req.user.id);

  return new ApiResponse(200, subscription, "Subscription updated successfully").send(res);
});

const deleteSubscription = catchAsync(async (req, res) => {
  await subscriptionService.deleteSubscription(req.params.id, req.user.id);

  return new ApiResponse(200, null, "Subscription deleted successfully").send(res);
});

module.exports = {
  createSubscription,
  getSubscriptions,
  getSubscription,
  updateSubscription,
  deleteSubscription,
};
