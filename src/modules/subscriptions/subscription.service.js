const Subscription = require("./subscription.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { applyStudentVisibility } = require("../../utils/contentAccess");
const { SEARCHABLE_FIELDS } = require("./subscription.constants");

const buildFilter = (query) => {
  const filter = { isDeleted: false };

  if (query.isRecommended !== undefined) {
    filter.isRecommended = query.isRecommended;
  }

  if (query.isActive !== undefined) {
    filter.isActive = query.isActive;
  }

  if (query.isVisible !== undefined) {
    filter.isVisible = query.isVisible;
  }

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  return filter;
};

const listSubscriptions = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "displayOrder");
  const filter = buildFilter(query);
  applyStudentVisibility(filter, requester);

  const { results, totalResults } = await paginate(Subscription, { filter, sort, skip, limit });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getSubscriptionById = async (id, requester) => {
  const filter = applyStudentVisibility({ _id: id, isDeleted: false }, requester);
  const subscription = await Subscription.findOne(filter);

  if (!subscription) {
    throw ApiError.notFound("Subscription not found");
  }

  return subscription;
};

const createSubscription = async (data, userId) => {
  return Subscription.create({ ...data, createdBy: userId, updatedBy: userId });
};

const updateSubscription = async (id, data, userId) => {
  const subscription = await Subscription.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: userId },
    { returnDocument: "after", runValidators: true }
  );

  if (!subscription) {
    throw ApiError.notFound("Subscription not found");
  }

  return subscription;
};

const deleteSubscription = async (id, userId) => {
  // Soft delete only — subscriptions must never be hard-removed, even when
  // globally hidden via the showSubscriptions feature flag (see Settings).
  const subscription = await Subscription.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: userId },
    { returnDocument: "after" }
  );

  if (!subscription) {
    throw ApiError.notFound("Subscription not found");
  }

  return subscription;
};

module.exports = {
  listSubscriptions,
  getSubscriptionById,
  createSubscription,
  updateSubscription,
  deleteSubscription,
};
