const Notification = require("./notification.model");
const Student = require("../students/student.model");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { getNotificationProvider } = require("./providers");
const { isAdmin } = require("../../utils/doctorScope");
const { TARGET_AUDIENCE_TYPES, SEARCHABLE_FIELDS } = require("./notification.constants");

// Only admin gets the unrestricted manager view. Doctors previously matched
// this too (both hold MANAGE_CONTENT), which meant every doctor saw every
// notification unfiltered — narrowing this to admin-only routes doctors
// through the existing role-aware buildAudienceFilter below instead, which
// already has a "doctors" audience branch that was effectively dead code.
const isManager = (requester) => isAdmin(requester);

// Notifications that are published and currently inside their optional
// schedule/expiration window. Scheduling a future notification therefore
// works today without a cron job — it simply won't match this filter until
// its scheduledPublishDate has passed.
const buildVisibilityFilter = () => {
  const now = new Date();

  return {
    isDeleted: false,
    isActive: true,
    isVisible: true,
    isPublished: true,
    $and: [
      { $or: [{ scheduledPublishDate: null }, { scheduledPublishDate: { $exists: false } }, { scheduledPublishDate: { $lte: now } }] },
      { $or: [{ expirationDate: null }, { expirationDate: { $exists: false } }, { expirationDate: { $gt: now } }] },
    ],
  };
};

const buildAudienceFilter = async (requester) => {
  const orConditions = [{ "targetAudience.type": TARGET_AUDIENCE_TYPES.ALL }];

  if (requester.role === "student") {
    orConditions.push({ "targetAudience.type": TARGET_AUDIENCE_TYPES.STUDENTS });

    const studentProfile = await Student.findOne({
      user: requester.id,
      isActive: true,
      isDeleted: false,
    });

    if (studentProfile) {
      orConditions.push({
        "targetAudience.type": TARGET_AUDIENCE_TYPES.SPECIFIC_STAGE,
        "targetAudience.stage": studentProfile.stage,
      });
    }
  }

  if (requester.role === "doctor") {
    orConditions.push({ "targetAudience.type": TARGET_AUDIENCE_TYPES.DOCTORS });
  }

  orConditions.push({
    "targetAudience.type": TARGET_AUDIENCE_TYPES.SPECIFIC_USERS,
    "targetAudience.users": requester.id,
  });

  return { $or: orConditions };
};

const buildManagerFilter = (query) => {
  const filter = { isDeleted: false };

  if (query.type !== undefined) {
    filter.type = query.type;
  }

  if (query.isPublished !== undefined) {
    filter.isPublished = query.isPublished;
  }

  if (query.isActive !== undefined) {
    filter.isActive = query.isActive;
  }

  if (query.isVisible !== undefined) {
    filter.isVisible = query.isVisible;
  }

  return filter;
};

const listNotifications = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "-createdAt");

  let filter;

  if (isManager(requester)) {
    filter = buildManagerFilter(query);
  } else {
    const audienceFilter = await buildAudienceFilter(requester);
    filter = { ...buildVisibilityFilter(), ...audienceFilter };
  }

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  const { results, totalResults } = await paginate(Notification, { filter, sort, skip, limit });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

const getNotificationById = async (id, requester) => {
  const baseFilter = { _id: id, isDeleted: false };

  if (isManager(requester)) {
    const notification = await Notification.findOne(baseFilter);

    if (!notification) {
      throw ApiError.notFound("Notification not found");
    }

    return notification;
  }

  const audienceFilter = await buildAudienceFilter(requester);
  const notification = await Notification.findOne({
    ...baseFilter,
    ...buildVisibilityFilter(),
    ...audienceFilter,
  });

  if (!notification) {
    throw ApiError.notFound("Notification not found");
  }

  return notification;
};

const isEffectiveNow = (notification) => {
  if (!notification.isPublished) {
    return false;
  }

  const now = new Date();

  if (notification.scheduledPublishDate && notification.scheduledPublishDate > now) {
    return false;
  }

  if (notification.expirationDate && notification.expirationDate <= now) {
    return false;
  }

  return true;
};

// Best-effort push dispatch. Delivery must never fail the API request —
// today this just logs via the noop provider; swapping in FCM/OneSignal
// later only means changing NOTIFICATION_PROVIDER, not this call site.
const dispatchIfEffective = async (notification) => {
  if (!isEffectiveNow(notification)) {
    return;
  }

  try {
    const provider = getNotificationProvider();
    await provider.send(notification, notification.targetAudience.users || []);
  } catch (err) {
    console.error("Notification delivery failed:", err.message);
  }
};

// Notifications can broadcast to every user on the platform — admin only.
// Enforced here in addition to the route guard (authorize("admin")) so this
// holds even if a route is ever re-wired to a shared permission.
const createNotification = async (data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can create notifications");
  }

  const notification = await Notification.create({ ...data, createdBy: requester.id, updatedBy: requester.id });

  await dispatchIfEffective(notification);

  return notification;
};

const updateNotification = async (id, data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can update notifications");
  }

  const notification = await Notification.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { ...data, updatedBy: requester.id },
    { returnDocument: "after", runValidators: true }
  );

  if (!notification) {
    throw ApiError.notFound("Notification not found");
  }

  return notification;
};

const deleteNotification = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete notifications");
  }

  const notification = await Notification.findOneAndUpdate(
    { _id: id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
    { returnDocument: "after" }
  );

  if (!notification) {
    throw ApiError.notFound("Notification not found");
  }

  return notification;
};

module.exports = {
  listNotifications,
  getNotificationById,
  createNotification,
  updateNotification,
  deleteNotification,
};
