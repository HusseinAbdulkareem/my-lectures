const Subscription = require("./subscription.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { applyStudentVisibility } = require("../../utils/contentAccess");
const { isAdmin } = require("../../utils/doctorScope");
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

// Subscription plans are platform-wide pricing/business data, not a
// doctor's own content — admin only. Enforced here in addition to the route
// guard (authorize("admin")) so this holds even if a route is ever
// re-wired to a shared permission.
const createSubscription = async (data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can create subscription plans");
  }

  return Subscription.create({ ...data, createdBy: requester.id, updatedBy: requester.id });
};

const updateSubscription = async (id, data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can update subscription plans");
  }

  const subscription = await Subscription.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: requester.id },
    { returnDocument: "after", runValidators: true }
  );

  if (!subscription) {
    throw ApiError.notFound("Subscription not found");
  }

  return subscription;
};

const deleteSubscription = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete subscription plans");
  }

  // Soft delete only — subscriptions must never be hard-removed, even when
  // globally hidden via the showSubscriptions feature flag (see Settings).
  const subscription = await Subscription.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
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
