const mongoose = require("mongoose");

const Student = require("../students/student.model");
const Doctor = require("../doctors/doctor.model");
const Stage = require("../stages/stage.model");
const Subject = require("../subjects/subject.model");
const Lecture = require("../lectures/lecture.model");
const Quiz = require("../quizzes/quiz.model");
const Attempt = require("../attempts/attempt.model");
const Notification = require("../notifications/notification.model");
const Subscription = require("../subscriptions/subscription.model");
const Upload = require("../uploads/upload.model");
const User = require("../users/user.model");
const Setting = require("../settings/setting.model");

const { SEARCHABLE_FIELDS: STUDENT_SEARCH_FIELDS } = require("../students/student.constants");
const { SEARCHABLE_FIELDS: DOCTOR_SEARCH_FIELDS } = require("../doctors/doctor.constants");
const { SEARCHABLE_FIELDS: SUBJECT_SEARCH_FIELDS } = require("../subjects/subject.constants");
const { SEARCHABLE_FIELDS: LECTURE_SEARCH_FIELDS } = require("../lectures/lecture.constants");
const { SEARCHABLE_FIELDS: QUIZ_SEARCH_FIELDS } = require("../quizzes/quiz.constants");
const { SEARCHABLE_FIELDS: NOTIFICATION_SEARCH_FIELDS } = require("../notifications/notification.constants");
const { SEARCHABLE_FIELDS: SUBSCRIPTION_SEARCH_FIELDS } = require("../subscriptions/subscription.constants");

const {
  DEFAULT_LATEST_RECORDS_LIMIT,
  DEFAULT_RECENT_ACTIVITY_LIMIT,
  DEFAULT_SEARCH_LIMIT,
  MAX_SEARCH_LIMIT,
  SEARCH_TYPES,
  ACTIVITY_TYPES,
  ACTIVITY_ACTIONS,
} = require("./dashboard.constants");

// ---------------------------------------------------------------------------
// Statistics — each entry is a plain countDocuments call. Kept as a flat,
// self-documenting table (rather than one clever aggregation) so adding a
// new stat later is a one-line change, and so it's obvious at a glance what
// every number in the dashboard actually means.
// ---------------------------------------------------------------------------
const getStatistics = async () => {
  const now = new Date();

  const countSpecs = {
    studentsTotal: [Student, { isDeleted: false }],
    studentsActive: [Student, { isDeleted: false, isActive: true }],
    studentsInactive: [Student, { isDeleted: false, isActive: false }],

    doctorsTotal: [Doctor, { isDeleted: false }],
    doctorsActive: [Doctor, { isDeleted: false, isActive: true }],

    stagesTotal: [Stage, { isDeleted: false }],
    stagesActive: [Stage, { isDeleted: false, isActive: true }],

    subjectsTotal: [Subject, { isDeleted: false }],
    subjectsActive: [Subject, { isDeleted: false, isActive: true }],

    lecturesTotal: [Lecture, { isDeleted: false }],
    lecturesActive: [Lecture, { isDeleted: false, isActive: true }],
    lecturesPublished: [Lecture, { isDeleted: false, isPublished: true }],
    lecturesDraft: [Lecture, { isDeleted: false, isPublished: false }],
    lecturesVisible: [Lecture, { isDeleted: false, isVisible: true }],
    lecturesHidden: [Lecture, { isDeleted: false, isVisible: false }],

    quizzesTotal: [Quiz, { isDeleted: false }],
    quizzesPublished: [Quiz, { isDeleted: false, isPublished: true }],
    quizzesDraft: [Quiz, { isDeleted: false, isPublished: false }],
    quizzesVisible: [Quiz, { isDeleted: false, isVisible: true }],
    quizzesHidden: [Quiz, { isDeleted: false, isVisible: false }],

    attemptsTotal: [Attempt, { isDeleted: false }],
    attemptsPassed: [Attempt, { isDeleted: false, passed: true }],
    attemptsFailed: [Attempt, { isDeleted: false, finishedAt: { $ne: null }, passed: false }],

    notificationsTotal: [Notification, { isDeleted: false }],
    notificationsPublished: [Notification, { isDeleted: false, isPublished: true }],
    notificationsScheduled: [
      Notification,
      { isDeleted: false, scheduledPublishDate: { $ne: null, $gt: now } },
    ],

    subscriptionsTotal: [Subscription, { isDeleted: false }],
    subscriptionsActive: [Subscription, { isDeleted: false, isActive: true }],
    subscriptionsVisible: [Subscription, { isDeleted: false, isVisible: true }],

    uploadsTotal: [Upload, {}],
    usersTotal: [User, {}],
  };

  const entries = Object.entries(countSpecs);
  const counts = await Promise.all(entries.map(([, [Model, filter]]) => Model.countDocuments(filter)));

  const c = {};
  entries.forEach(([key], index) => {
    c[key] = counts[index];
  });

  return {
    students: { total: c.studentsTotal, active: c.studentsActive, inactive: c.studentsInactive },
    doctors: { total: c.doctorsTotal, active: c.doctorsActive },
    stages: { total: c.stagesTotal, active: c.stagesActive },
    subjects: { total: c.subjectsTotal, active: c.subjectsActive },
    lectures: {
      total: c.lecturesTotal,
      active: c.lecturesActive,
      published: c.lecturesPublished,
      draft: c.lecturesDraft,
      visible: c.lecturesVisible,
      hidden: c.lecturesHidden,
    },
    quizzes: {
      total: c.quizzesTotal,
      published: c.quizzesPublished,
      draft: c.quizzesDraft,
      visible: c.quizzesVisible,
      hidden: c.quizzesHidden,
    },
    quizAttempts: { total: c.attemptsTotal, passed: c.attemptsPassed, failed: c.attemptsFailed },
    notifications: {
      total: c.notificationsTotal,
      published: c.notificationsPublished,
      scheduled: c.notificationsScheduled,
    },
    subscriptions: {
      total: c.subscriptionsTotal,
      active: c.subscriptionsActive,
      visible: c.subscriptionsVisible,
    },
    uploads: { total: c.uploadsTotal },
    users: { total: c.usersTotal },
  };
};

// ---------------------------------------------------------------------------
// Latest records — one lean, minimally-selected, bounded query per
// collection, run in parallel. Populates are limited to the single
// lightweight field the dashboard examples actually asked for.
// ---------------------------------------------------------------------------
const getLatestRecords = async ({ limit = DEFAULT_LATEST_RECORDS_LIMIT } = {}) => {
  const [students, doctors, lectures, quizzes, notifications, uploads] = await Promise.all([
    Student.find({ isDeleted: false })
      .select("name stage isActive createdAt")
      .populate({ path: "stage", select: "name" })
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Doctor.find({ isDeleted: false })
      .select("name isActive createdAt")
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Lecture.find({ isDeleted: false })
      .select("title subject doctor isPublished isVisible createdAt")
      .populate({ path: "subject", select: "name" })
      .populate({ path: "doctor", select: "name" })
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Quiz.find({ isDeleted: false })
      .select("title subject totalMarks isPublished createdAt")
      .populate({ path: "subject", select: "name" })
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Notification.find({ isDeleted: false })
      .select("title type isPublished createdAt")
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Upload.find({})
      .select("originalName category size url createdAt")
      .sort("-createdAt")
      .limit(limit)
      .lean(),
  ]);

  return { students, doctors, lectures, quizzes, notifications, uploads };
};

// ---------------------------------------------------------------------------
// Recent activity — derived from existing document timestamps, NOT a real
// audit log (none exists yet). `inferAction` is the one place that guesses
// what happened; a future AuditLog collection would replace only this
// function's internals; the response shape (id/type/title/subtitle/action/
// createdBy/createdAt) would not need to change.
// ---------------------------------------------------------------------------
const inferAction = (doc) => {
  const created = doc.createdAt ? new Date(doc.createdAt).getTime() : null;
  const updated = doc.updatedAt ? new Date(doc.updatedAt).getTime() : null;

  if (created !== null && updated !== null && created === updated) {
    return ACTIVITY_ACTIONS.CREATED;
  }

  if (doc.isPublished === true) {
    return ACTIVITY_ACTIONS.PUBLISHED;
  }

  return ACTIVITY_ACTIONS.UPDATED;
};

const toActivityItem = (doc, type, titleField, subtitle = null) => ({
  id: doc._id,
  type,
  title: doc[titleField],
  subtitle,
  action: inferAction(doc),
  createdBy: doc.createdBy || null,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

const getRecentActivity = async ({ limit = DEFAULT_RECENT_ACTIVITY_LIMIT, dateFrom, dateTo } = {}) => {
  const updatedAtRange = {};

  if (dateFrom) {
    updatedAtRange.$gte = new Date(dateFrom);
  }

  if (dateTo) {
    updatedAtRange.$lte = new Date(dateTo);
  }

  const hasRange = Object.keys(updatedAtRange).length > 0;
  const rangeFilter = (field) => (hasRange ? { [field]: updatedAtRange } : {});

  const [students, doctors, lectures, quizzes, notifications, uploads, subscriptions] = await Promise.all([
    Student.find({ isDeleted: false, ...rangeFilter("updatedAt") })
      .select("name createdBy createdAt updatedAt")
      .sort("-updatedAt")
      .limit(limit)
      .lean(),
    Doctor.find({ isDeleted: false, ...rangeFilter("updatedAt") })
      .select("name createdBy createdAt updatedAt")
      .sort("-updatedAt")
      .limit(limit)
      .lean(),
    Lecture.find({ isDeleted: false, ...rangeFilter("updatedAt") })
      .select("title isPublished createdBy createdAt updatedAt")
      .sort("-updatedAt")
      .limit(limit)
      .lean(),
    Quiz.find({ isDeleted: false, ...rangeFilter("updatedAt") })
      .select("title isPublished createdBy createdAt updatedAt")
      .sort("-updatedAt")
      .limit(limit)
      .lean(),
    Notification.find({ isDeleted: false, ...rangeFilter("updatedAt") })
      .select("title type isPublished createdBy createdAt updatedAt")
      .sort("-updatedAt")
      .limit(limit)
      .lean(),
    Upload.find({ ...rangeFilter("createdAt") })
      .select("originalName category createdBy createdAt")
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Subscription.find({ isDeleted: false, ...rangeFilter("updatedAt") })
      .select("name createdBy createdAt updatedAt")
      .sort("-updatedAt")
      .limit(limit)
      .lean(),
  ]);

  const items = [
    ...students.map((d) => toActivityItem(d, ACTIVITY_TYPES.STUDENT, "name")),
    ...doctors.map((d) => toActivityItem(d, ACTIVITY_TYPES.DOCTOR, "name")),
    ...lectures.map((d) => toActivityItem(d, ACTIVITY_TYPES.LECTURE, "title")),
    ...quizzes.map((d) => toActivityItem(d, ACTIVITY_TYPES.QUIZ, "title")),
    ...notifications.map((d) => toActivityItem(d, ACTIVITY_TYPES.NOTIFICATION, "title", d.type)),
    ...uploads.map((d) => ({
      id: d._id,
      type: ACTIVITY_TYPES.UPLOAD,
      title: d.originalName,
      subtitle: d.category,
      action: ACTIVITY_ACTIONS.UPLOADED,
      createdBy: d.createdBy || null,
      createdAt: d.createdAt,
      updatedAt: d.createdAt,
    })),
    ...subscriptions.map((d) => toActivityItem(d, ACTIVITY_TYPES.SUBSCRIPTION, "name")),
  ];

  items.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return items.slice(0, limit).map(({ updatedAt, ...rest }) => rest);
};

// ---------------------------------------------------------------------------
// Reports — small reference collections (Stage, Subject) are fetched once
// into in-memory maps; the larger collections are grouped with aggregation
// pipelines and joined against those maps in application code. This avoids
// $lookup pipelines while still doing the actual counting server-side.
// ---------------------------------------------------------------------------
const toObjectId = (id) => new mongoose.Types.ObjectId(id);

const getReports = async ({ stage, subject, doctor, dateFrom, dateTo } = {}) => {
  const [stages, subjects] = await Promise.all([
    Stage.find({ isDeleted: false }).select("name").lean(),
    Subject.find({ isDeleted: false }).select("name").lean(),
  ]);

  const stageMap = new Map(stages.map((s) => [s._id.toString(), s.name]));
  const subjectMap = new Map(subjects.map((s) => [s._id.toString(), s.name]));

  const studentMatch = { isDeleted: false };
  const subjectMatch = { isDeleted: false };
  const doctorMatch = { isDeleted: false };
  const lectureMatch = { isDeleted: false };
  const quizMatch = { isDeleted: false };
  const attemptMatch = { isDeleted: false, finishedAt: { $ne: null } };

  if (stage) {
    studentMatch.stage = toObjectId(stage);
    subjectMatch.stage = toObjectId(stage);
  }

  if (subject) {
    doctorMatch.subjects = toObjectId(subject);
    lectureMatch.subject = toObjectId(subject);
    quizMatch.subject = toObjectId(subject);
  }

  if (doctor) {
    lectureMatch.doctor = toObjectId(doctor);
  }

  if (dateFrom) {
    attemptMatch.finishedAt.$gte = new Date(dateFrom);
  }

  if (dateTo) {
    attemptMatch.finishedAt.$lte = new Date(dateTo);
  }

  const [
    studentsPerStageAgg,
    subjectsPerStageAgg,
    doctorsPerSubjectAgg,
    lecturesPerSubjectAgg,
    quizzesPerSubjectAgg,
    quizPerformanceAgg,
  ] = await Promise.all([
    Student.aggregate([{ $match: studentMatch }, { $group: { _id: "$stage", count: { $sum: 1 } } }]),
    Subject.aggregate([{ $match: subjectMatch }, { $group: { _id: "$stage", count: { $sum: 1 } } }]),
    Doctor.aggregate([
      { $match: doctorMatch },
      { $unwind: "$subjects" },
      { $group: { _id: "$subjects", count: { $sum: 1 } } },
    ]),
    Lecture.aggregate([
      { $match: lectureMatch },
      {
        $group: {
          _id: "$subject",
          total: { $sum: 1 },
          published: { $sum: { $cond: ["$isPublished", 1, 0] } },
          draft: { $sum: { $cond: ["$isPublished", 0, 1] } },
        },
      },
    ]),
    Quiz.aggregate([
      { $match: quizMatch },
      {
        $group: {
          _id: "$subject",
          total: { $sum: 1 },
          published: { $sum: { $cond: ["$isPublished", 1, 0] } },
          draft: { $sum: { $cond: ["$isPublished", 0, 1] } },
        },
      },
    ]),
    Attempt.aggregate([
      { $match: attemptMatch },
      {
        $group: {
          _id: null,
          totalAttempts: { $sum: 1 },
          averagePercentage: { $avg: "$percentage" },
          passedAttempts: { $sum: { $cond: ["$passed", 1, 0] } },
        },
      },
    ]),
  ]);

  const mapStageGroup = (rows) =>
    rows.map((row) => ({
      stageId: row._id,
      stageName: stageMap.get(row._id?.toString()) || null,
      count: row.count,
    }));

  const mapSubjectCountGroup = (rows) =>
    rows.map((row) => ({
      subjectId: row._id,
      subjectName: subjectMap.get(row._id?.toString()) || null,
      count: row.count,
    }));

  const mapSubjectBreakdownGroup = (rows) =>
    rows.map((row) => ({
      subjectId: row._id,
      subjectName: subjectMap.get(row._id?.toString()) || null,
      total: row.total,
      published: row.published,
      draft: row.draft,
    }));

  const performance = quizPerformanceAgg[0] || { totalAttempts: 0, averagePercentage: 0, passedAttempts: 0 };
  const failedAttempts = performance.totalAttempts - performance.passedAttempts;
  const passRate = performance.totalAttempts > 0 ? (performance.passedAttempts / performance.totalAttempts) * 100 : 0;

  return {
    studentsPerStage: mapStageGroup(studentsPerStageAgg),
    subjectsPerStage: mapStageGroup(subjectsPerStageAgg),
    doctorsPerSubject: mapSubjectCountGroup(doctorsPerSubjectAgg),
    lecturesPerSubject: mapSubjectBreakdownGroup(lecturesPerSubjectAgg),
    quizzesPerSubject: mapSubjectBreakdownGroup(quizzesPerSubjectAgg),
    quizPerformance: {
      totalAttempts: performance.totalAttempts,
      averagePercentage: Math.round((performance.averagePercentage || 0) * 100) / 100,
      passedAttempts: performance.passedAttempts,
      failedAttempts,
      passRate: Math.round(passRate * 100) / 100,
    },
  };
};

// ---------------------------------------------------------------------------
// Application status — reads the existing Setting collection directly (same
// source of truth as the Settings and Mobile modules). No new setting keys,
// no second settings source.
// ---------------------------------------------------------------------------
const getApplicationStatus = async () => {
  const settings = await Setting.find().lean();
  const map = settings.reduce((acc, setting) => {
    acc[setting.key] = setting.value;
    return acc;
  }, {});

  return {
    maintenanceMode: Boolean(map.maintenanceMode),
    forceUpdate: Boolean(map.forceUpdate),
    minimumSupportedVersion: map.minimumSupportedVersion || null,
    latestVersion: map.latestVersion || null,
    enableRegistration: Boolean(map.allowRegistration),
    featureFlags: {
      showSubscriptions: Boolean(map.showSubscriptions),
      showAI: Boolean(map.showAI),
      showNotifications: Boolean(map.showNotifications),
      showLeaderboard: Boolean(map.showLeaderboard),
      showQuizzes: Boolean(map.showQuizzes),
      showLectures: Boolean(map.showLectures),
      showExams: Boolean(map.showExams),
      enableGuestMode: Boolean(map.enableGuestMode),
      enableDownloads: Boolean(map.enableDownloads),
      enableCertificates: Boolean(map.enableCertificates),
    },
  };
};

// ---------------------------------------------------------------------------
// Global search — bilingual regex search across 7 collections in parallel.
// User input is regex-escaped locally (the shared utils/search.js helper
// does not escape; left as-is to avoid touching code other modules already
// depend on — see final summary).
// ---------------------------------------------------------------------------
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildBilingualFilter = (term, fields) => {
  const regex = new RegExp(escapeRegex(term), "i");
  return { $or: fields.map((field) => ({ [field]: regex })) };
};

const STATUS_FIELD_BY_GROUP = {
  [SEARCH_TYPES.STUDENTS]: "isActive",
  [SEARCH_TYPES.DOCTORS]: "isActive",
  [SEARCH_TYPES.SUBJECTS]: "isActive",
  [SEARCH_TYPES.LECTURES]: "isPublished",
  [SEARCH_TYPES.QUIZZES]: "isPublished",
  [SEARCH_TYPES.NOTIFICATIONS]: "isPublished",
  [SEARCH_TYPES.SUBSCRIPTIONS]: "isActive",
};

const buildStatusFilter = (group, status) => {
  const field = STATUS_FIELD_BY_GROUP[group];

  if (!status || !field) {
    return {};
  }

  if (field === "isActive" && status === "active") return { isActive: true };
  if (field === "isActive" && status === "inactive") return { isActive: false };
  if (field === "isPublished" && status === "published") return { isPublished: true };
  if (field === "isPublished" && status === "draft") return { isPublished: false };

  return {};
};

const computeStatus = (doc, group) => {
  const field = STATUS_FIELD_BY_GROUP[group];

  if (field === "isActive") {
    return doc.isActive ? "active" : "inactive";
  }

  if (field === "isPublished") {
    return doc.isPublished ? "published" : "draft";
  }

  return null;
};

const SEARCH_GROUP_CONFIG = {
  [SEARCH_TYPES.STUDENTS]: { Model: Student, fields: STUDENT_SEARCH_FIELDS, titleField: "name", select: "name isActive createdAt" },
  [SEARCH_TYPES.DOCTORS]: { Model: Doctor, fields: DOCTOR_SEARCH_FIELDS, titleField: "name", select: "name isActive createdAt" },
  [SEARCH_TYPES.SUBJECTS]: { Model: Subject, fields: SUBJECT_SEARCH_FIELDS, titleField: "name", select: "name isActive createdAt" },
  [SEARCH_TYPES.LECTURES]: { Model: Lecture, fields: LECTURE_SEARCH_FIELDS, titleField: "title", select: "title isPublished createdAt" },
  [SEARCH_TYPES.QUIZZES]: { Model: Quiz, fields: QUIZ_SEARCH_FIELDS, titleField: "title", select: "title isPublished createdAt" },
  [SEARCH_TYPES.NOTIFICATIONS]: {
    Model: Notification,
    fields: NOTIFICATION_SEARCH_FIELDS,
    titleField: "title",
    select: "title isPublished createdAt",
  },
  [SEARCH_TYPES.SUBSCRIPTIONS]: {
    Model: Subscription,
    fields: SUBSCRIPTION_SEARCH_FIELDS,
    titleField: "name",
    select: "name isActive createdAt",
  },
};

const search = async ({ q, limit = DEFAULT_SEARCH_LIMIT, types, status }) => {
  const requestedGroups = Array.isArray(types) && types.length > 0 ? types : Object.values(SEARCH_TYPES);
  const boundedLimit = Math.min(limit, MAX_SEARCH_LIMIT);

  const groupEntries = Object.entries(SEARCH_GROUP_CONFIG).filter(([group]) => requestedGroups.includes(group));

  const queryResults = await Promise.all(
    groupEntries.map(([group, { Model, fields, select }]) => {
      const filter = {
        isDeleted: false,
        ...buildBilingualFilter(q, fields),
        ...buildStatusFilter(group, status),
      };

      return Model.find(filter).select(select).limit(boundedLimit).lean();
    })
  );

  const response = {};
  Object.values(SEARCH_TYPES).forEach((group) => {
    response[group] = [];
  });

  groupEntries.forEach(([group, { titleField }], index) => {
    response[group] = queryResults[index].map((doc) => ({
      id: doc._id,
      type: group,
      title: doc[titleField],
      subtitle: null,
      status: computeStatus(doc, group),
      createdAt: doc.createdAt,
    }));
  });

  return response;
};

// ---------------------------------------------------------------------------
// Overview — composes the sections above. Each section is fetched exactly
// once; draftCounts is projected from the already-fetched statistics rather
// than re-querying. Each of getStatistics/getRecentActivity/getReports is
// independently exported so a future caching layer can wrap any one of them
// without touching the others or this composition.
// ---------------------------------------------------------------------------
const getOverview = async (query = {}) => {
  const [statistics, recentActivity, latestRecords, reports, applicationStatus] = await Promise.all([
    getStatistics(),
    getRecentActivity({ limit: query.recentActivityLimit }),
    getLatestRecords({ limit: query.latestRecordsLimit }),
    getReports({}),
    getApplicationStatus(),
  ]);

  const draftCounts = {
    lectures: statistics.lectures.draft,
    quizzes: statistics.quizzes.draft,
    notifications: statistics.notifications.total - statistics.notifications.published,
  };

  return {
    statistics,
    draftCounts,
    recentActivity,
    latestRecords,
    reports,
    applicationStatus,
    future: {
      note: "These sections require tracking data this system does not currently collect. They are intentionally left null, not fabricated or zeroed.",
      dailyStatistics: null,
      weeklyStatistics: null,
      monthlyStatistics: null,
      yearlyStatistics: null,
      subscriptionRevenue: null,
      storeRevenue: null,
      studentProgress: null,
      lectureWatchAnalytics: null,
      mostViewedLectures: null,
      quizCompletionAnalytics: null,
      aiUsageAnalytics: null,
    },
  };
};

module.exports = {
  getStatistics,
  getLatestRecords,
  getRecentActivity,
  getReports,
  getApplicationStatus,
  search,
  getOverview,
};
