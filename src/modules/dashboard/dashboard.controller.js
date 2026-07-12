const catchAsync = require("../../utils/catchAsync");
const ApiResponse = require("../../utils/ApiResponse");
const dashboardService = require("./dashboard.service");

const getOverview = catchAsync(async (req, res) => {
  const overview = await dashboardService.getOverview(req.query, req.user);

  return new ApiResponse(200, overview, "Dashboard overview retrieved successfully").send(res);
});

const getStatistics = catchAsync(async (req, res) => {
  const statistics = await dashboardService.getStatistics(req.user);

  return new ApiResponse(200, statistics, "Dashboard statistics retrieved successfully").send(res);
});

const getRecentActivity = catchAsync(async (req, res) => {
  const activity = await dashboardService.getRecentActivity(req.query, req.user);

  return new ApiResponse(200, activity, "Recent activity retrieved successfully").send(res);
});

const getReports = catchAsync(async (req, res) => {
  const reports = await dashboardService.getReports(req.query, req.user);

  return new ApiResponse(200, reports, "Dashboard reports retrieved successfully").send(res);
});

const search = catchAsync(async (req, res) => {
  const results = await dashboardService.search(req.query, req.user);

  return new ApiResponse(200, results, "Search results retrieved successfully").send(res);
});

module.exports = { getOverview, getStatistics, getRecentActivity, getReports, search };
