const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { getNotificationProvider } = require("./providers");
const { isAdmin } = require("../../utils/doctorScope");
const { toBilingualColumns } = require("../../utils/bilingual");
const { TARGET_AUDIENCE_TYPES, SEARCHABLE_FIELDS } = require("./notification.constants");

const TARGET_USERS_INCLUDE = { targetUsers: { select: { userId: true } } };
const SORTABLE_FIELDS = [
  "id", "titleAr", "titleEn", "bodyAr", "bodyEn", "type", "audienceType", "audienceStageId",
  "publishImmediately", "scheduledPublishDate", "expirationDate", "isPublished",
  "isActive", "isVisible", "isDeleted", "createdBy", "updatedBy", "createdAt", "updatedAt",
];

// Reconstructs the original embedded-subdocument `targetAudience` shape
// (`{ type, stage, users }`) from the flattened columns + join-table rows —
// the public response contract never changed, only the storage. `stage`/
// `users` here were never expanded into full objects by this service
// before this migration either (always raw ids), so no relation expansion
// is needed.
const toNotificationDTO = (notification) => ({
  _id: notification.id,
  title: { ar: notification.titleAr, en: notification.titleEn },
  body: { ar: notification.bodyAr, en: notification.bodyEn },
  image: notification.image,
  type: notification.type,
  targetAudience: {
    type: notification.audienceType,
    ...(notification.audienceStageId ? { stage: notification.audienceStageId } : {}),
    ...(notification.audienceType === TARGET_AUDIENCE_TYPES.SPECIFIC_USERS
      ? { users: (notification.targetUsers || []).map((t) => t.userId) }
      : {}),
  },
  publishImmediately: notification.publishImmediately,
  scheduledPublishDate: notification.scheduledPublishDate,
  expirationDate: notification.expirationDate,
  isPublished: notification.isPublished,
  isActive: notification.isActive,
  isVisible: notification.isVisible,
  isDeleted: notification.isDeleted,
  deletedAt: notification.deletedAt,
  createdBy: notification.createdBy,
  updatedBy: notification.updatedBy,
  createdAt: notification.createdAt,
  updatedAt: notification.updatedAt,
});

// Only admin gets the unrestricted manager view. Doctors previously matched
// this too (both hold MANAGE_CONTENT), which meant every doctor saw every
// notification unfiltered — narrowing this to admin-only routes doctors
// through the existing role-aware buildAudienceFilter below instead, which
// already has a "doctors" audience branch that was effectively dead code.
const isManager = (requester) => isAdmin(requester);

// Notifications that are published and currently inside their optional
// schedule/expiration window. Scheduling a future notification therefore
// works today without a cron job — it simply won't match this filter until
// its scheduledPublishDate has passed. (The old Mongo filter also matched a
// wholly-absent field via $exists:false — Postgres columns are always NULL,
// never "absent", so that branch collapses into the null check below; an
// intentional simplification, not a behavior regression.)
const buildVisibilityFilter = () => {
  const now = new Date();

  return {
    isDeleted: false,
    isActive: true,
    isVisible: true,
    isPublished: true,
    AND: [
      { OR: [{ scheduledPublishDate: null }, { scheduledPublishDate: { lte: now } }] },
      { OR: [{ expirationDate: null }, { expirationDate: { gt: now } }] },
    ],
  };
};

const buildAudienceFilter = async (requester) => {
  const orConditions = [{ audienceType: TARGET_AUDIENCE_TYPES.ALL }];

  if (requester.role === "student") {
    orConditions.push({ audienceType: TARGET_AUDIENCE_TYPES.STUDENTS });

    const studentProfile = await prisma.student.findFirst({
      where: { userId: requester.id, isActive: true, isDeleted: false },
    });

    if (studentProfile) {
      orConditions.push({ audienceType: TARGET_AUDIENCE_TYPES.SPECIFIC_STAGE, audienceStageId: studentProfile.stageId });
    }
  }

  if (requester.role === "doctor") {
    orConditions.push({ audienceType: TARGET_AUDIENCE_TYPES.DOCTORS });
  }

  orConditions.push({
    audienceType: TARGET_AUDIENCE_TYPES.SPECIFIC_USERS,
    targetUsers: { some: { userId: requester.id } },
  });

  return { OR: orConditions };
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
  const orderBy = buildSortQuery(query.sort, "-createdAt", SORTABLE_FIELDS);

  let filter;

  if (isManager(requester)) {
    filter = buildManagerFilter(query);
  } else {
    const audienceFilter = await buildAudienceFilter(requester);
    filter = { ...buildVisibilityFilter(), ...audienceFilter };
  }

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  const { results, totalResults } = await paginate(prisma.notification, {
    where: filter,
    orderBy,
    skip,
    take: limit,
    include: TARGET_USERS_INCLUDE,
  });

  return { results: results.map(toNotificationDTO), meta: buildPaginationMeta(page, limit, totalResults) };
};

const getNotificationById = async (id, requester) => {
  const baseFilter = { id, isDeleted: false };

  if (isManager(requester)) {
    const notification = await prisma.notification.findFirst({ where: baseFilter, include: TARGET_USERS_INCLUDE });

    if (!notification) {
      throw ApiError.notFound("Notification not found");
    }

    return toNotificationDTO(notification);
  }

  const audienceFilter = await buildAudienceFilter(requester);
  const notification = await prisma.notification.findFirst({
    where: { ...baseFilter, ...buildVisibilityFilter(), ...audienceFilter },
    include: TARGET_USERS_INCLUDE,
  });

  if (!notification) {
    throw ApiError.notFound("Notification not found");
  }

  return toNotificationDTO(notification);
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

  const { title, body, targetAudience, ...rest } = data;

  const notification = await prisma.$transaction(async (tx) => {
    const created = await tx.notification.create({
      data: {
        ...rest,
        ...toBilingualColumns("title", title),
        ...toBilingualColumns("body", body),
        audienceType: targetAudience.type,
        audienceStageId: targetAudience.stage || null,
        createdBy: requester.id,
        updatedBy: requester.id,
        ...(targetAudience.type === TARGET_AUDIENCE_TYPES.SPECIFIC_USERS
          ? { targetUsers: { create: targetAudience.users.map((userId) => ({ userId })) } }
          : {}),
      },
      include: TARGET_USERS_INCLUDE,
    });

    return created;
  });

  const dto = toNotificationDTO(notification);
  await dispatchIfEffective(dto);

  return dto;
};

const updateNotification = async (id, data, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can update notifications");
  }

  const { title, body, targetAudience, ...rest } = data;

  try {
    const notification = await prisma.$transaction(async (tx) => {
      if (targetAudience !== undefined) {
        await tx.notificationTargetUser.deleteMany({ where: { notificationId: id } });
      }

      return tx.notification.update({
        where: { id, isDeleted: false },
        data: {
          ...rest,
          ...(title !== undefined ? toBilingualColumns("title", title) : {}),
          ...(body !== undefined ? toBilingualColumns("body", body) : {}),
          ...(targetAudience !== undefined
            ? {
                audienceType: targetAudience.type,
                audienceStageId: targetAudience.stage || null,
                ...(targetAudience.type === TARGET_AUDIENCE_TYPES.SPECIFIC_USERS
                  ? { targetUsers: { create: targetAudience.users.map((userId) => ({ userId })) } }
                  : {}),
              }
            : {}),
          updatedBy: requester.id,
        },
        include: TARGET_USERS_INCLUDE,
      });
    });

    return toNotificationDTO(notification);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Notification not found");
    }
    throw error;
  }
};

const deleteNotification = async (id, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can delete notifications");
  }

  try {
    const notification = await prisma.notification.update({
      where: { id, isDeleted: false },
      data: { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
      include: TARGET_USERS_INCLUDE,
    });

    return toNotificationDTO(notification);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Notification not found");
    }
    throw error;
  }
};

module.exports = {
  listNotifications,
  getNotificationById,
  createNotification,
  updateNotification,
  deleteNotification,
};
