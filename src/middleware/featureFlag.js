const Setting = require("../modules/settings/setting.model");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

// Gates a route behind a boolean Setting (e.g. showAI). Not attached to any
// route yet — this exists so a future feature (AI, etc.) can be wired up as
// `router.post("/ai/generate", authenticate, requireFeatureFlag("showAI"), ...)`
// without adding a new gating mechanism at that point.
const requireFeatureFlag = (key) =>
  catchAsync(async (req, res, next) => {
    const setting = await Setting.findOne({ key });

    if (!setting || !setting.value) {
      throw ApiError.forbidden("This feature is currently disabled");
    }

    next();
  });

module.exports = requireFeatureFlag;
