const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { applyStudentVisibility } = require("../../utils/contentAccess");
const { isAdmin } = require("../../utils/doctorScope");
const { toBilingualColumns } = require("../../utils/bilingual");
const { serialize } = require("../../utils/serialize");
const { SUBSCRIPTION_MANIFEST } = require("../../utils/serializeManifests");
const { SEARCHABLE_FIELDS } = require("./subscription.constants");

const SORTABLE_FIELDS = [
  "id", "nameAr", "nameEn", "descriptionAr", "descriptionEn", "price", "currency",
  "durationInDays", "displayOrder", "isRecommended",
  "isActive", "isVisible", "isDeleted", "createdBy", "updatedBy", "createdAt", "updatedAt",
];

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
  const orderBy = buildSortQuery(query.sort, "displayOrder", SORTABLE_FIELDS);
  const filter = buildFilter(query);
  applyStudentVisibility(filter, requester);

  const { results, totalResults } = await paginate(prisma.subscription, { where: filter, orderBy, skip, take: limit });

  return { results: serialize(results, SUBSCRIPTION_MANIFEST), meta: buildPaginationMeta(page, limit, totalResults) };
};

const getSubscriptionById = async (id, requester) => {
  const filter = applyStudentVisibility({ id, isDeleted: false }, requester);
  const subscription = await prisma.subscription.findFirst({ where: filter });

  if (!subscription) {
    throw ApiError.notFound("Subscription not found");
  }

  return serialize(subscription, SUBSCRIPTION_MANIFEST);
};

// Subscription plans are platform-wide pricing/business data, not a
// doctor's own content — admin only. Enforced here in addition to the route
// guard (authorize("admin")) so this holds even if a route is ever
// re-wired to a shared permission.
const createSubscription = async (data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can create subscription plans");
  }

  const { name, description, ...rest } = data;
  const subscription = await prisma.subscription.create({
    data: {
      ...rest,
      ...toBilingualColumns("name", name),
      ...(description !== undefined ? toBilingualColumns("description", description) : {}),
      createdBy: requester.id,
      updatedBy: requester.id,
    },
  });

  return serialize(subscription, SUBSCRIPTION_MANIFEST);
};

const updateSubscription = async (id, data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can update subscription plans");
  }

  const { name, description, ...rest } = data;

  try {
    const subscription = await prisma.subscription.update({
      where: { id, isDeleted: false },
      data: {
        ...rest,
        ...(name !== undefined ? toBilingualColumns("name", name) : {}),
        ...(description !== undefined ? toBilingualColumns("description", description) : {}),
        updatedBy: requester.id,
      },
    });

    return serialize(subscription, SUBSCRIPTION_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Subscription not found");
    }
    throw error;
  }
};

const deleteSubscription = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete subscription plans");
  }

  // Soft delete only — subscriptions must never be hard-removed, even when
  // globally hidden via the showSubscriptions feature flag (see Settings).
  try {
    const subscription = await prisma.subscription.update({
      where: { id, isDeleted: false },
      data: { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
    });

    return serialize(subscription, SUBSCRIPTION_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Subscription not found");
    }
    throw error;
  }
};

module.exports = {
  listSubscriptions,
  getSubscriptionById,
  createSubscription,
  updateSubscription,
  deleteSubscription,
};
