const { prisma } = require("../../config/prisma");

const { SEARCHABLE_FIELDS: STUDENT_SEARCH_FIELDS } = require("../students/student.constants");
const { SEARCHABLE_FIELDS: DOCTOR_SEARCH_FIELDS } = require("../doctors/doctor.constants");
const { SEARCHABLE_FIELDS: SUBJECT_SEARCH_FIELDS } = require("../subjects/subject.constants");
const { SEARCHABLE_FIELDS: LECTURE_SEARCH_FIELDS } = require("../lectures/lecture.constants");
const { SEARCHABLE_FIELDS: QUIZ_SEARCH_FIELDS } = require("../quizzes/quiz.constants");
const { SEARCHABLE_FIELDS: NOTIFICATION_SEARCH_FIELDS } = require("../notifications/notification.constants");
const { SEARCHABLE_FIELDS: SUBSCRIPTION_SEARCH_FIELDS } = require("../subscriptions/subscription.constants");

const { isDoctor, getOwnDoctorId, getOwnAssignmentIds, getOwnLectureIds, getOwnQuizIds } = require("../../utils/doctorScope");
const { buildSearchQuery } = require("../../utils/search");

const {
  DEFAULT_LATEST_RECORDS_LIMIT,
  DEFAULT_RECENT_ACTIVITY_LIMIT,
  DEFAULT_SEARCH_LIMIT,
  MAX_SEARCH_LIMIT,
  SEARCH_TYPES,
  ACTIVITY_TYPES,
  ACTIVITY_ACTIONS,
} = require("./dashboard.constants");

// Reconstructs a flat `${base}Ar`/`${base}En` column pair into the nested
// `{ ar, en }` shape every bilingual field has always presented as — used
// throughout this file's bespoke, narrowly-projected queries instead of the
// generic serialize()/manifest pattern, since every shape here is a one-off
// dashboard projection, not a full-model CRUD response.
const bilingual = (row, base) => (row ? { ar: row[`${base}Ar`], en: row[`${base}En`] } : null);

// ---------------------------------------------------------------------------
// Statistics — each entry is a plain count call. Kept as a flat,
// self-documenting table (rather than one clever aggregation) so adding a
// new stat later is a one-line change, and so it's obvious at a glance what
// every number in the dashboard actually means.
// ---------------------------------------------------------------------------
// Doctor-scoped statistics: only counts the caller's own lectures, quizzes,
// attempts on those quizzes, and their own uploads. Platform-wide business
// data (students, subscriptions, other doctors, users) is intentionally
// excluded — it is not "the authenticated doctor's own content".
const getDoctorStatistics = async (requester) => {
  const ownDoctorId = await getOwnDoctorId(requester);
  const ownAssignmentIds = await getOwnAssignmentIds(ownDoctorId);
  const ownLectureIds = await getOwnLectureIds(ownDoctorId);
  const ownQuizIds = await getOwnQuizIds(ownDoctorId);

  const countSpecs = {
    lecturesTotal: [prisma.lecture, { isDeleted: false, id: { in: ownLectureIds } }],
    lecturesActive: [prisma.lecture, { isDeleted: false, id: { in: ownLectureIds }, isActive: true }],
    lecturesPublished: [prisma.lecture, { isDeleted: false, id: { in: ownLectureIds }, isPublished: true }],
    lecturesDraft: [prisma.lecture, { isDeleted: false, id: { in: ownLectureIds }, isPublished: false }],
    lecturesVisible: [prisma.lecture, { isDeleted: false, id: { in: ownLectureIds }, isVisible: true }],
    lecturesHidden: [prisma.lecture, { isDeleted: false, id: { in: ownLectureIds }, isVisible: false }],

    quizzesTotal: [prisma.quiz, { isDeleted: false, id: { in: ownQuizIds } }],
    quizzesPublished: [prisma.quiz, { isDeleted: false, id: { in: ownQuizIds }, isPublished: true }],
    quizzesDraft: [prisma.quiz, { isDeleted: false, id: { in: ownQuizIds }, isPublished: false }],
    quizzesVisible: [prisma.quiz, { isDeleted: false, id: { in: ownQuizIds }, isVisible: true }],
    quizzesHidden: [prisma.quiz, { isDeleted: false, id: { in: ownQuizIds }, isVisible: false }],

    attemptsTotal: [prisma.attempt, { isDeleted: false, quizId: { in: ownQuizIds } }],
    attemptsPassed: [prisma.attempt, { isDeleted: false, quizId: { in: ownQuizIds }, passed: true }],
    attemptsFailed: [prisma.attempt, { isDeleted: false, quizId: { in: ownQuizIds }, finishedAt: { not: null }, passed: false }],

    uploadsTotal: [prisma.upload, { assignmentId: { in: ownAssignmentIds } }],
  };

  const entries = Object.entries(countSpecs);
  const counts = await Promise.all(entries.map(([, [model, where]]) => model.count({ where })));

  const c = {};
  entries.forEach(([key], index) => {
    c[key] = counts[index];
  });

  return {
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
    uploads: { total: c.uploadsTotal },
  };
};

const getStatistics = async (requester) => {
  if (requester && isDoctor(requester)) {
    return getDoctorStatistics(requester);
  }

  const now = new Date();

  const countSpecs = {
    studentsTotal: [prisma.student, { isDeleted: false }],
    studentsActive: [prisma.student, { isDeleted: false, isActive: true }],
    studentsInactive: [prisma.student, { isDeleted: false, isActive: false }],

    doctorsTotal: [prisma.doctor, { isDeleted: false }],
    doctorsActive: [prisma.doctor, { isDeleted: false, isActive: true }],

    stagesTotal: [prisma.stage, { isDeleted: false }],
    stagesActive: [prisma.stage, { isDeleted: false, isActive: true }],

    subjectsTotal: [prisma.subject, { isDeleted: false }],
    subjectsActive: [prisma.subject, { isDeleted: false, isActive: true }],

    lecturesTotal: [prisma.lecture, { isDeleted: false }],
    lecturesActive: [prisma.lecture, { isDeleted: false, isActive: true }],
    lecturesPublished: [prisma.lecture, { isDeleted: false, isPublished: true }],
    lecturesDraft: [prisma.lecture, { isDeleted: false, isPublished: false }],
    lecturesVisible: [prisma.lecture, { isDeleted: false, isVisible: true }],
    lecturesHidden: [prisma.lecture, { isDeleted: false, isVisible: false }],

    quizzesTotal: [prisma.quiz, { isDeleted: false }],
    quizzesPublished: [prisma.quiz, { isDeleted: false, isPublished: true }],
    quizzesDraft: [prisma.quiz, { isDeleted: false, isPublished: false }],
    quizzesVisible: [prisma.quiz, { isDeleted: false, isVisible: true }],
    quizzesHidden: [prisma.quiz, { isDeleted: false, isVisible: false }],

    attemptsTotal: [prisma.attempt, { isDeleted: false }],
    attemptsPassed: [prisma.attempt, { isDeleted: false, passed: true }],
    attemptsFailed: [prisma.attempt, { isDeleted: false, finishedAt: { not: null }, passed: false }],

    notificationsTotal: [prisma.notification, { isDeleted: false }],
    notificationsPublished: [prisma.notification, { isDeleted: false, isPublished: true }],
    notificationsScheduled: [prisma.notification, { isDeleted: false, scheduledPublishDate: { not: null, gt: now } }],

    subscriptionsTotal: [prisma.subscription, { isDeleted: false }],
    subscriptionsActive: [prisma.subscription, { isDeleted: false, isActive: true }],
    subscriptionsVisible: [prisma.subscription, { isDeleted: false, isVisible: true }],

    uploadsTotal: [prisma.upload, {}],
    usersTotal: [prisma.user, {}],
  };

  const entries = Object.entries(countSpecs);
  const counts = await Promise.all(entries.map(([, [model, where]]) => model.count({ where })));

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
// Latest records — one minimally-selected, bounded query per collection, run
// in parallel. Includes are limited to the single lightweight relation the
// dashboard examples actually asked for.
// ---------------------------------------------------------------------------
const getDoctorLatestRecords = async (requester, limit) => {
  const ownDoctorId = await getOwnDoctorId(requester);
  const ownAssignmentIds = await getOwnAssignmentIds(ownDoctorId);
  const ownLectureIds = await getOwnLectureIds(ownDoctorId);
  const ownQuizIds = await getOwnQuizIds(ownDoctorId);

  const [lectureRows, quizRows, uploadRows, attemptRows] = await Promise.all([
    prisma.lecture.findMany({
      where: { isDeleted: false, id: { in: ownLectureIds } },
      include: { assignment: { include: { subject: true, doctor: true } } },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    }),
    prisma.quiz.findMany({
      where: { isDeleted: false, id: { in: ownQuizIds } },
      include: { lecture: true },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    }),
    prisma.upload.findMany({
      where: { assignmentId: { in: ownAssignmentIds } },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    }),
    // Only finished attempts — an in-progress attempt has no score/result yet
    // and isn't "recent activity" a doctor needs to see.
    prisma.attempt.findMany({
      where: { isDeleted: false, quizId: { in: ownQuizIds }, finishedAt: { not: null } },
      include: { student: true, quiz: true },
      orderBy: [{ finishedAt: "desc" }],
      take: limit,
    }),
  ]);

  const lectures = lectureRows.map((l) => ({
    _id: l.id,
    title: bilingual(l, "title"),
    assignment: l.assignment
      ? {
          subject: l.assignment.subject ? { name: bilingual(l.assignment.subject, "name") } : null,
          doctor: l.assignment.doctor ? { name: bilingual(l.assignment.doctor, "name") } : null,
        }
      : null,
    isPublished: l.isPublished,
    isVisible: l.isVisible,
    createdAt: l.createdAt,
  }));

  const quizzes = quizRows.map((q) => ({
    _id: q.id,
    title: bilingual(q, "title"),
    lecture: q.lecture ? { _id: q.lecture.id, title: bilingual(q.lecture, "title") } : null,
    totalMarks: q.totalMarks,
    isPublished: q.isPublished,
    createdAt: q.createdAt,
  }));

  const uploads = uploadRows.map((u) => ({
    _id: u.id,
    originalName: u.originalName,
    category: u.category,
    size: u.size,
    url: u.url,
    createdAt: u.createdAt,
  }));

  const attempts = attemptRows.map((a) => ({
    _id: a.id,
    student: a.student ? { name: bilingual(a.student, "name") } : null,
    quiz: a.quiz ? { title: bilingual(a.quiz, "title") } : null,
    score: a.score,
    percentage: a.percentage,
    passed: a.passed,
    finishedAt: a.finishedAt,
  }));

  return { lectures, quizzes, uploads, attempts };
};

const getLatestRecords = async ({ limit = DEFAULT_LATEST_RECORDS_LIMIT } = {}, requester) => {
  if (requester && isDoctor(requester)) {
    return getDoctorLatestRecords(requester, limit);
  }

  const [studentRows, doctorRows, lectureRows, quizRows, notificationRows, uploadRows, subscriptionRows] = await Promise.all([
    prisma.student.findMany({
      where: { isDeleted: false },
      include: { stage: true },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    }),
    prisma.doctor.findMany({
      where: { isDeleted: false },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    }),
    prisma.lecture.findMany({
      where: { isDeleted: false },
      include: { assignment: { include: { subject: true, doctor: true } } },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    }),
    prisma.quiz.findMany({
      where: { isDeleted: false },
      include: { lecture: { include: { assignment: { include: { subject: true } } } } },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    }),
    prisma.notification.findMany({
      where: { isDeleted: false },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    }),
    prisma.upload.findMany({ orderBy: [{ createdAt: "desc" }], take: limit }),
    // Subscription = a purchasable plan definition in this system, not a
    // per-student purchase record (no such model exists yet). "Recent
    // subscriptions" therefore lists recently added/updated plans.
    prisma.subscription.findMany({
      where: { isDeleted: false },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    }),
  ]);

  const students = studentRows.map((s) => ({
    _id: s.id,
    name: bilingual(s, "name"),
    stage: s.stage ? { name: bilingual(s.stage, "name") } : null,
    isActive: s.isActive,
    createdAt: s.createdAt,
  }));

  const doctors = doctorRows.map((d) => ({ _id: d.id, name: bilingual(d, "name"), isActive: d.isActive, createdAt: d.createdAt }));

  const lectures = lectureRows.map((l) => ({
    _id: l.id,
    title: bilingual(l, "title"),
    assignment: l.assignment
      ? {
          subject: l.assignment.subject ? { name: bilingual(l.assignment.subject, "name") } : null,
          doctor: l.assignment.doctor ? { name: bilingual(l.assignment.doctor, "name") } : null,
        }
      : null,
    isPublished: l.isPublished,
    isVisible: l.isVisible,
    createdAt: l.createdAt,
  }));

  const quizzes = quizRows.map((q) => ({
    _id: q.id,
    title: bilingual(q, "title"),
    lecture: q.lecture
      ? {
          _id: q.lecture.id,
          title: bilingual(q.lecture, "title"),
          assignment: q.lecture.assignment
            ? { subject: q.lecture.assignment.subject ? { name: bilingual(q.lecture.assignment.subject, "name") } : null }
            : null,
        }
      : null,
    totalMarks: q.totalMarks,
    isPublished: q.isPublished,
    createdAt: q.createdAt,
  }));

  // Only `.type` is ever read by any current dashboard consumer — `stage`
  // is included when set, `users` is deliberately omitted here (it would
  // need a per-row join-table query the old embedded-array version never
  // paid for either at this call site).
  const notifications = notificationRows.map((n) => ({
    _id: n.id,
    title: bilingual(n, "title"),
    type: n.type,
    targetAudience: { type: n.audienceType, ...(n.audienceStageId ? { stage: n.audienceStageId } : {}) },
    isPublished: n.isPublished,
    createdAt: n.createdAt,
  }));

  const uploads = uploadRows.map((u) => ({
    _id: u.id,
    originalName: u.originalName,
    category: u.category,
    size: u.size,
    url: u.url,
    createdAt: u.createdAt,
  }));

  const subscriptions = subscriptionRows.map((s) => ({
    _id: s.id,
    name: bilingual(s, "name"),
    price: s.price,
    currency: s.currency,
    isActive: s.isActive,
    createdAt: s.createdAt,
  }));

  return { students, doctors, lectures, quizzes, notifications, uploads, subscriptions };
};

// ---------------------------------------------------------------------------
// Recent activity — derived from existing row timestamps, NOT a real audit
// log (none exists yet). `inferAction` is the one place that guesses what
// happened; a future AuditLog table would replace only this function's
// internals; the response shape (id/type/title/subtitle/action/createdBy/
// createdAt) would not need to change.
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

const getDoctorRecentActivity = async (requester, limit, rangeFilter) => {
  const ownDoctorId = await getOwnDoctorId(requester);
  const ownAssignmentIds = await getOwnAssignmentIds(ownDoctorId);
  const ownLectureIds = await getOwnLectureIds(ownDoctorId);
  const ownQuizIds = await getOwnQuizIds(ownDoctorId);

  const [lectureRows, quizRows, uploadRows] = await Promise.all([
    prisma.lecture.findMany({
      where: { isDeleted: false, id: { in: ownLectureIds }, ...rangeFilter("updatedAt") },
      orderBy: [{ updatedAt: "desc" }],
      take: limit,
    }),
    prisma.quiz.findMany({
      where: { isDeleted: false, id: { in: ownQuizIds }, ...rangeFilter("updatedAt") },
      orderBy: [{ updatedAt: "desc" }],
      take: limit,
    }),
    prisma.upload.findMany({
      where: { assignmentId: { in: ownAssignmentIds }, ...rangeFilter("createdAt") },
      orderBy: [{ createdAt: "desc" }],
      take: limit,
    }),
  ]);

  const items = [
    ...lectureRows.map((d) => toActivityItem({ _id: d.id, title: bilingual(d, "title"), isPublished: d.isPublished, createdBy: d.createdBy, createdAt: d.createdAt, updatedAt: d.updatedAt }, ACTIVITY_TYPES.LECTURE, "title")),
    ...quizRows.map((d) => toActivityItem({ _id: d.id, title: bilingual(d, "title"), isPublished: d.isPublished, createdBy: d.createdBy, createdAt: d.createdAt, updatedAt: d.updatedAt }, ACTIVITY_TYPES.QUIZ, "title")),
    ...uploadRows.map((d) => ({
      id: d.id,
      type: ACTIVITY_TYPES.UPLOAD,
      title: d.originalName,
      subtitle: d.category,
      action: ACTIVITY_ACTIONS.UPLOADED,
      createdBy: d.createdBy || null,
      createdAt: d.createdAt,
      updatedAt: d.createdAt,
    })),
  ];

  items.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return items.slice(0, limit).map(({ updatedAt, ...rest }) => rest);
};

const getRecentActivity = async ({ limit = DEFAULT_RECENT_ACTIVITY_LIMIT, dateFrom, dateTo } = {}, requester) => {
  const updatedAtRange = {};

  if (dateFrom) {
    updatedAtRange.gte = new Date(dateFrom);
  }

  if (dateTo) {
    updatedAtRange.lte = new Date(dateTo);
  }

  const hasRange = Object.keys(updatedAtRange).length > 0;
  const rangeFilter = (field) => (hasRange ? { [field]: updatedAtRange } : {});

  if (requester && isDoctor(requester)) {
    return getDoctorRecentActivity(requester, limit, rangeFilter);
  }

  const [studentRows, doctorRows, lectureRows, quizRows, notificationRows, uploadRows, subscriptionRows] = await Promise.all([
    prisma.student.findMany({ where: { isDeleted: false, ...rangeFilter("updatedAt") }, orderBy: [{ updatedAt: "desc" }], take: limit }),
    prisma.doctor.findMany({ where: { isDeleted: false, ...rangeFilter("updatedAt") }, orderBy: [{ updatedAt: "desc" }], take: limit }),
    prisma.lecture.findMany({ where: { isDeleted: false, ...rangeFilter("updatedAt") }, orderBy: [{ updatedAt: "desc" }], take: limit }),
    prisma.quiz.findMany({ where: { isDeleted: false, ...rangeFilter("updatedAt") }, orderBy: [{ updatedAt: "desc" }], take: limit }),
    prisma.notification.findMany({ where: { isDeleted: false, ...rangeFilter("updatedAt") }, orderBy: [{ updatedAt: "desc" }], take: limit }),
    prisma.upload.findMany({ where: { ...rangeFilter("createdAt") }, orderBy: [{ createdAt: "desc" }], take: limit }),
    prisma.subscription.findMany({ where: { isDeleted: false, ...rangeFilter("updatedAt") }, orderBy: [{ updatedAt: "desc" }], take: limit }),
  ]);

  const items = [
    ...studentRows.map((d) => toActivityItem({ _id: d.id, name: bilingual(d, "name"), createdBy: d.createdBy, createdAt: d.createdAt, updatedAt: d.updatedAt }, ACTIVITY_TYPES.STUDENT, "name")),
    ...doctorRows.map((d) => toActivityItem({ _id: d.id, name: bilingual(d, "name"), createdBy: d.createdBy, createdAt: d.createdAt, updatedAt: d.updatedAt }, ACTIVITY_TYPES.DOCTOR, "name")),
    ...lectureRows.map((d) => toActivityItem({ _id: d.id, title: bilingual(d, "title"), isPublished: d.isPublished, createdBy: d.createdBy, createdAt: d.createdAt, updatedAt: d.updatedAt }, ACTIVITY_TYPES.LECTURE, "title")),
    ...quizRows.map((d) => toActivityItem({ _id: d.id, title: bilingual(d, "title"), isPublished: d.isPublished, createdBy: d.createdBy, createdAt: d.createdAt, updatedAt: d.updatedAt }, ACTIVITY_TYPES.QUIZ, "title")),
    ...notificationRows.map((d) => toActivityItem({ _id: d.id, title: bilingual(d, "title"), isPublished: d.isPublished, createdBy: d.createdBy, createdAt: d.createdAt, updatedAt: d.updatedAt }, ACTIVITY_TYPES.NOTIFICATION, "title", d.type)),
    ...uploadRows.map((d) => ({
      id: d.id,
      type: ACTIVITY_TYPES.UPLOAD,
      title: d.originalName,
      subtitle: d.category,
      action: ACTIVITY_ACTIONS.UPLOADED,
      createdBy: d.createdBy || null,
      createdAt: d.createdAt,
      updatedAt: d.createdAt,
    })),
    ...subscriptionRows.map((d) => toActivityItem({ _id: d.id, name: bilingual(d, "name"), createdBy: d.createdBy, createdAt: d.createdAt, updatedAt: d.updatedAt }, ACTIVITY_TYPES.SUBSCRIPTION, "name")),
  ];

  items.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return items.slice(0, limit).map(({ updatedAt, ...rest }) => rest);
};

// ---------------------------------------------------------------------------
// Reports — small reference collections (Stage, Subject) are fetched once
// into in-memory maps; grouping by a directly-owned field uses Prisma's
// native groupBy; grouping by a field that lives on a JOINED table (e.g.
// lectures by their assignment's subject) fetches the narrow join and groups
// in application code — this project's chosen replacement for Mongo's
// $lookup+$group, avoiding raw SQL entirely.
// ---------------------------------------------------------------------------
const groupCountBy = (rows, keyFn) => {
  const buckets = new Map();

  rows.forEach((row) => {
    const key = keyFn(row);
    if (!buckets.has(key)) buckets.set(key, { total: 0, published: 0, draft: 0 });
    const bucket = buckets.get(key);
    bucket.total += 1;
    if (row.isPublished) bucket.published += 1;
    else bucket.draft += 1;
  });

  return [...buckets.entries()].map(([_id, counts]) => ({ _id, ...counts }));
};

const getAttemptPerformance = async (where) => {
  const [agg, passedCount] = await Promise.all([
    prisma.attempt.aggregate({ where, _count: { _all: true }, _avg: { percentage: true } }),
    prisma.attempt.count({ where: { ...where, passed: true } }),
  ]);

  return { totalAttempts: agg._count._all, averagePercentage: agg._avg.percentage || 0, passedAttempts: passedCount };
};

// Doctor-scoped reports: lectures/quizzes per subject and quiz performance
// are restricted to the caller's own lectures/quizzes. studentsPerStage,
// subjectsPerStage, and doctorsPerSubject are platform-wide reference data
// with no doctor-ownership relation and are intentionally omitted — never
// derived from (or influenced by) the `doctor` query param.
const getDoctorReports = async (requester, { subject, dateFrom, dateTo }) => {
  const ownDoctorId = await getOwnDoctorId(requester);
  const assignmentFilter = { doctorId: ownDoctorId };
  if (subject) assignmentFilter.subjectId = subject;
  const ownAssignments = await prisma.doctorAssignment.findMany({ where: assignmentFilter, select: { id: true } });
  const ownAssignmentIds = ownAssignments.map((a) => a.id);
  const ownLectures = await prisma.lecture.findMany({ where: { assignmentId: { in: ownAssignmentIds }, isDeleted: false }, select: { id: true } });
  const ownLectureIds = ownLectures.map((l) => l.id);
  const ownQuizzes = await prisma.quiz.findMany({ where: { lectureId: { in: ownLectureIds }, isDeleted: false }, select: { id: true } });
  const ownQuizIds = ownQuizzes.map((q) => q.id);

  const subjects = await prisma.subject.findMany({ where: { isDeleted: false }, select: { id: true, nameAr: true, nameEn: true } });
  const subjectMap = new Map(subjects.map((s) => [s.id, bilingual(s, "name")]));

  const lectureMatch = { isDeleted: false, assignmentId: { in: ownAssignmentIds } };
  const quizMatch = { isDeleted: false, lectureId: { in: ownLectureIds } };
  const attemptMatch = { isDeleted: false, finishedAt: { not: null }, quizId: { in: ownQuizIds } };

  if (dateFrom || dateTo) {
    attemptMatch.finishedAt = {
      not: null,
      ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
      ...(dateTo ? { lte: new Date(dateTo) } : {}),
    };
  }

  const [lectureRows, quizRows, performance] = await Promise.all([
    prisma.lecture.findMany({ where: lectureMatch, select: { isPublished: true, assignment: { select: { subjectId: true } } } }),
    prisma.quiz.findMany({ where: quizMatch, select: { isPublished: true, lecture: { select: { assignment: { select: { subjectId: true } } } } } }),
    getAttemptPerformance(attemptMatch),
  ]);

  const lecturesPerSubjectAgg = groupCountBy(lectureRows, (row) => row.assignment?.subjectId ?? null);
  const quizzesPerSubjectAgg = groupCountBy(quizRows, (row) => row.lecture?.assignment?.subjectId ?? null);

  const mapSubjectBreakdownGroup = (rows) =>
    rows.map((row) => ({
      subjectId: row._id,
      subjectName: subjectMap.get(row._id) || null,
      total: row.total,
      published: row.published,
      draft: row.draft,
    }));

  const failedAttempts = performance.totalAttempts - performance.passedAttempts;
  const passRate = performance.totalAttempts > 0 ? (performance.passedAttempts / performance.totalAttempts) * 100 : 0;

  return {
    lecturesPerSubject: mapSubjectBreakdownGroup(lecturesPerSubjectAgg),
    quizzesPerSubject: mapSubjectBreakdownGroup(quizzesPerSubjectAgg),
    quizPerformance: {
      totalAttempts: performance.totalAttempts,
      averagePercentage: Math.round(performance.averagePercentage * 100) / 100,
      passedAttempts: performance.passedAttempts,
      failedAttempts,
      passRate: Math.round(passRate * 100) / 100,
    },
  };
};

const getReports = async ({ stage, subject, doctor, dateFrom, dateTo } = {}, requester) => {
  if (requester && isDoctor(requester)) {
    return getDoctorReports(requester, { subject, dateFrom, dateTo });
  }

  const [stages, subjects] = await Promise.all([
    prisma.stage.findMany({ where: { isDeleted: false }, select: { id: true, nameAr: true, nameEn: true } }),
    prisma.subject.findMany({ where: { isDeleted: false }, select: { id: true, nameAr: true, nameEn: true } }),
  ]);

  const stageMap = new Map(stages.map((s) => [s.id, bilingual(s, "name")]));
  const subjectMap = new Map(subjects.map((s) => [s.id, bilingual(s, "name")]));

  const studentMatch = { isDeleted: false };
  const subjectMatch = { isDeleted: false };
  const assignmentMatch = {};
  const attemptMatch = { isDeleted: false, finishedAt: { not: null } };

  if (stage) {
    studentMatch.stageId = stage;
    subjectMatch.stageId = stage;
    assignmentMatch.stageId = stage;
  }

  if (subject) {
    assignmentMatch.subjectId = subject;
  }

  if (doctor) {
    assignmentMatch.doctorId = doctor;
  }

  const scopedAssignments = await prisma.doctorAssignment.findMany({ where: assignmentMatch, select: { id: true } });
  const scopedAssignmentIds = scopedAssignments.map((a) => a.id);
  const scopedLectures = await prisma.lecture.findMany({
    where: { assignmentId: { in: scopedAssignmentIds }, isDeleted: false },
    select: { id: true },
  });
  const scopedLectureIds = scopedLectures.map((l) => l.id);
  const lectureMatch = { isDeleted: false, id: { in: scopedLectureIds } };
  const quizMatch = { isDeleted: false, lectureId: { in: scopedLectureIds } };

  if (dateFrom || dateTo) {
    attemptMatch.finishedAt = {
      not: null,
      ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
      ...(dateTo ? { lte: new Date(dateTo) } : {}),
    };
  }

  const [
    studentsPerStageRaw,
    subjectsPerStageRaw,
    assignmentRows,
    lectureRows,
    quizRows,
    performance,
  ] = await Promise.all([
    prisma.student.groupBy({ by: ["stageId"], where: studentMatch, _count: { _all: true } }),
    prisma.subject.groupBy({ by: ["stageId"], where: subjectMatch, _count: { _all: true } }),
    prisma.doctorAssignment.findMany({ where: assignmentMatch, select: { subjectId: true, doctorId: true } }),
    prisma.lecture.findMany({ where: lectureMatch, select: { isPublished: true, assignment: { select: { subjectId: true } } } }),
    prisma.quiz.findMany({ where: quizMatch, select: { isPublished: true, lecture: { select: { assignment: { select: { subjectId: true } } } } } }),
    getAttemptPerformance(attemptMatch),
  ]);

  const studentsPerStageAgg = studentsPerStageRaw.map((row) => ({ _id: row.stageId, count: row._count._all }));
  const subjectsPerStageAgg = subjectsPerStageRaw.map((row) => ({ _id: row.stageId, count: row._count._all }));

  const doctorsBySubject = new Map();
  assignmentRows.forEach((row) => {
    if (!doctorsBySubject.has(row.subjectId)) doctorsBySubject.set(row.subjectId, new Set());
    doctorsBySubject.get(row.subjectId).add(row.doctorId);
  });
  const doctorsPerSubjectAgg = [...doctorsBySubject.entries()].map(([subjectId, doctorSet]) => ({ _id: subjectId, count: doctorSet.size }));

  const lecturesPerSubjectAgg = groupCountBy(lectureRows, (row) => row.assignment?.subjectId ?? null);
  const quizzesPerSubjectAgg = groupCountBy(quizRows, (row) => row.lecture?.assignment?.subjectId ?? null);

  const mapStageGroup = (rows) => rows.map((row) => ({ stageId: row._id, stageName: stageMap.get(row._id) || null, count: row.count }));

  const mapSubjectCountGroup = (rows) => rows.map((row) => ({ subjectId: row._id, subjectName: subjectMap.get(row._id) || null, count: row.count }));

  const mapSubjectBreakdownGroup = (rows) =>
    rows.map((row) => ({
      subjectId: row._id,
      subjectName: subjectMap.get(row._id) || null,
      total: row.total,
      published: row.published,
      draft: row.draft,
    }));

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
      averagePercentage: Math.round(performance.averagePercentage * 100) / 100,
      passedAttempts: performance.passedAttempts,
      failedAttempts,
      passRate: Math.round(passRate * 100) / 100,
    },
  };
};

// ---------------------------------------------------------------------------
// Application status — reads the existing Setting table directly (same
// source of truth as the Settings and Mobile modules). No new setting keys,
// no second settings source.
// ---------------------------------------------------------------------------
const getApplicationStatus = async () => {
  const settings = await prisma.setting.findMany();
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
// Global search — bilingual case-insensitive search across 7 collections in
// parallel, via the same shared buildSearchQuery() every module's list
// endpoint uses (Prisma's parameterized `contains` needs no regex-escaping,
// so the old local escapeRegex/buildBilingualFilter duplicate is gone).
// ---------------------------------------------------------------------------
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
  [SEARCH_TYPES.STUDENTS]: { model: prisma.student, fields: STUDENT_SEARCH_FIELDS, bilingualBase: "name", extraSelect: { isActive: true } },
  [SEARCH_TYPES.DOCTORS]: { model: prisma.doctor, fields: DOCTOR_SEARCH_FIELDS, bilingualBase: "name", extraSelect: { isActive: true } },
  [SEARCH_TYPES.SUBJECTS]: { model: prisma.subject, fields: SUBJECT_SEARCH_FIELDS, bilingualBase: "name", extraSelect: { isActive: true } },
  [SEARCH_TYPES.LECTURES]: { model: prisma.lecture, fields: LECTURE_SEARCH_FIELDS, bilingualBase: "title", extraSelect: { isPublished: true } },
  [SEARCH_TYPES.QUIZZES]: { model: prisma.quiz, fields: QUIZ_SEARCH_FIELDS, bilingualBase: "title", extraSelect: { isPublished: true } },
  [SEARCH_TYPES.NOTIFICATIONS]: { model: prisma.notification, fields: NOTIFICATION_SEARCH_FIELDS, bilingualBase: "title", extraSelect: { isPublished: true } },
  [SEARCH_TYPES.SUBSCRIPTIONS]: { model: prisma.subscription, fields: SUBSCRIPTION_SEARCH_FIELDS, bilingualBase: "name", extraSelect: { isActive: true } },
};

// Doctor callers may only search their own lectures/quizzes — every other
// group (students, other doctors, subjects, notifications, subscriptions)
// has no doctor-ownership relation and is returned empty rather than
// leaking platform-wide data.
const DOCTOR_SEARCHABLE_GROUPS = [SEARCH_TYPES.LECTURES, SEARCH_TYPES.QUIZZES];

const search = async ({ q, limit = DEFAULT_SEARCH_LIMIT, types, status }, requester) => {
  const requestedGroups = Array.isArray(types) && types.length > 0 ? types : Object.values(SEARCH_TYPES);
  const boundedLimit = Math.min(limit, MAX_SEARCH_LIMIT);

  const doctorScoped = requester && isDoctor(requester);
  const allowedGroups = doctorScoped
    ? requestedGroups.filter((group) => DOCTOR_SEARCHABLE_GROUPS.includes(group))
    : requestedGroups;

  const groupEntries = Object.entries(SEARCH_GROUP_CONFIG).filter(([group]) => allowedGroups.includes(group));

  let ownLectureIds = null;
  let ownQuizIds = null;

  if (doctorScoped) {
    const ownDoctorId = await getOwnDoctorId(requester);
    ownLectureIds = await getOwnLectureIds(ownDoctorId);
    ownQuizIds = await getOwnQuizIds(ownDoctorId);
  }

  const queryResults = await Promise.all(
    groupEntries.map(([group, { model, fields, bilingualBase, extraSelect }]) => {
      const filter = {
        isDeleted: false,
        ...buildSearchQuery(q, fields),
        ...buildStatusFilter(group, status),
      };

      if (doctorScoped && group === SEARCH_TYPES.LECTURES) {
        filter.id = { in: ownLectureIds };
      }

      if (doctorScoped && group === SEARCH_TYPES.QUIZZES) {
        filter.id = { in: ownQuizIds };
      }

      return model.findMany({
        where: filter,
        select: { id: true, [`${bilingualBase}Ar`]: true, [`${bilingualBase}En`]: true, createdAt: true, ...extraSelect },
        take: boundedLimit,
      });
    })
  );

  const response = {};
  Object.values(SEARCH_TYPES).forEach((group) => {
    response[group] = [];
  });

  groupEntries.forEach(([group, { bilingualBase }], index) => {
    response[group] = queryResults[index].map((doc) => ({
      id: doc.id,
      type: group,
      title: bilingual(doc, bilingualBase),
      subtitle: null,
      status: computeStatus(doc, group),
      createdAt: doc.createdAt,
    }));
  });

  return response;
};

// ---------------------------------------------------------------------------
// Dashboard view — the ready-to-render DTO the React dashboard page consumes
// (GET /dashboard/overview -> body.data.dashboard). Built entirely from the
// statistics/recentActivity/latestRecords/reports sections already fetched
// by getOverview below — no extra queries. The frontend does zero counting,
// filtering, or ownership scoping: it only maps a `key`/`type` to an icon
// component (icons cannot travel over JSON) and formats dates with
// toLocaleString, matching every other page in this app.
// ---------------------------------------------------------------------------
const ACTIVITY_MESSAGE_BUILDERS = {
  [ACTIVITY_TYPES.STUDENT]: (item) =>
    item.action === ACTIVITY_ACTIONS.CREATED ? `انضم طالب جديد: ${item.title}` : `تم تحديث بيانات الطالب: ${item.title}`,
  [ACTIVITY_TYPES.DOCTOR]: (item) =>
    item.action === ACTIVITY_ACTIONS.CREATED ? `انضم مدرس جديد: ${item.title}` : `تم تحديث بيانات المدرس: ${item.title}`,
  [ACTIVITY_TYPES.LECTURE]: (item) => {
    if (item.action === ACTIVITY_ACTIONS.PUBLISHED) return `تم نشر محاضرة: ${item.title}`;
    if (item.action === ACTIVITY_ACTIONS.CREATED) return `تمت إضافة محاضرة جديدة: ${item.title}`;
    return `تم تحديث محاضرة: ${item.title}`;
  },
  [ACTIVITY_TYPES.QUIZ]: (item) => {
    if (item.action === ACTIVITY_ACTIONS.PUBLISHED) return `تم نشر اختبار: ${item.title}`;
    if (item.action === ACTIVITY_ACTIONS.CREATED) return `تمت إضافة اختبار جديد: ${item.title}`;
    return `تم تحديث اختبار: ${item.title}`;
  },
  [ACTIVITY_TYPES.NOTIFICATION]: (item) => `تم إرسال إشعار: ${item.title}`,
  [ACTIVITY_TYPES.UPLOAD]: (item) => `تم رفع ملف: ${item.title}`,
  [ACTIVITY_TYPES.SUBSCRIPTION]: (item) =>
    item.action === ACTIVITY_ACTIONS.CREATED ? `تمت إضافة خطة اشتراك: ${item.title}` : `تم تحديث خطة اشتراك: ${item.title}`,
};

// Student/doctor names and lecture/quiz/notification/subscription titles are
// bilingual `{ar, en}` fields; upload titles (originalName) are plain
// strings. Normalize both to a single display string before building the
// Arabic sentence below.
const titleText = (title) => (title && typeof title === "object" ? title.ar || title.en : title) || "-";

const mapActivityFeed = (items) =>
  items.map((item) => {
    const normalized = { ...item, title: titleText(item.title) };
    return {
      id: item.id,
      typeKey: item.type,
      message: (ACTIVITY_MESSAGE_BUILDERS[item.type] || ((i) => i.title))(normalized),
      date: item.createdAt,
    };
  });

// Static per-role action config. Doctors never receive an action outside
// their own content (/students, /doctors, /subscriptions, /settings are
// admin-only) — enforced here, not by the frontend trusting a role check.
const ADMIN_QUICK_ACTIONS = [
  { key: "addStudent", label: "إضافة طالب", to: "/students" },
  { key: "addDoctor", label: "إضافة مدرس", to: "/doctors" },
  { key: "addStage", label: "إضافة مرحلة", to: "/stages" },
  { key: "addSubject", label: "إضافة مادة", to: "/subjects" },
  { key: "addLecture", label: "إضافة محاضرة", to: "/lectures" },
  { key: "manageSubscriptions", label: "إدارة الاشتراكات", to: "/subscriptions" },
  { key: "settings", label: "الإعدادات", to: "/settings" },
];

const DOCTOR_QUICK_ACTIONS = [
  { key: "addLecture", label: "إضافة محاضرة", to: "/lectures" },
  { key: "uploadFiles", label: "رفع ملفات", to: "/uploads" },
  { key: "createQuiz", label: "إنشاء اختبار", to: "/quizzes" },
  { key: "sendNotification", label: "إرسال إشعار", to: "/notifications" },
];

const bilingualText = (field) => field?.ar || field?.en || "-";

const buildAdminDashboardView = ({ statistics, recentActivity, latestRecords, reports }) => {
  const stats = [
    { key: "students", label: "إجمالي الطلاب", value: statistics.students.total },
    { key: "doctors", label: "المدرسون النشطون", value: statistics.doctors.active },
    { key: "subscriptions", label: "خطط الاشتراك النشطة", value: statistics.subscriptions.active },
    { key: "lectures", label: "إجمالي المحاضرات", value: statistics.lectures.total },
    { key: "quizzes", label: "إجمالي الاختبارات", value: statistics.quizzes.total },
    { key: "notifications", label: "الإشعارات المنشورة", value: statistics.notifications.published },
  ];

  const studentsPerStage = reports.studentsPerStage
    .filter((row) => row.stageName)
    .map((row) => ({ label: bilingualText(row.stageName), value: row.count }));

  const charts = {
    primary: studentsPerStage.length
      ? { component: "weekly", key: "studentsPerStage", title: "الطلاب حسب المرحلة", description: "توزيع الطلاب على المراحل الدراسية", data: studentsPerStage }
      : null,
    secondary: {
      component: "weekly",
      key: "quizResults",
      title: "أداء الاختبارات",
      description: "نتائج جميع محاولات الطلاب على مستوى المنصة",
      data: [
        { label: "ناجح", value: statistics.quizAttempts.passed },
        { label: "راسب", value: statistics.quizAttempts.failed },
      ],
    },
  };

  const widgets = {
    recentStudents: latestRecords.students.map((s) => ({
      id: s._id,
      name: bilingualText(s.name),
      stage: bilingualText(s.stage?.name),
      status: s.isActive ? "نشط" : "غير نشط",
    })),
    recentSubscriptions: latestRecords.subscriptions.map((s) => ({
      id: s._id,
      studentName: bilingualText(s.name),
      plan: `${s.price} ${s.currency}`,
      endDate: s.createdAt,
      status: s.isActive ? "نشط" : "غير نشط",
    })),
    latestNotifications: latestRecords.notifications.map((n) => ({
      id: n._id,
      title: bilingualText(n.title),
      audience: n.targetAudience?.type || null,
      date: n.createdAt,
      status: n.isPublished ? "منشور" : "مسودة",
    })),
  };

  return { role: "admin", stats, charts, widgets, quickActions: ADMIN_QUICK_ACTIONS, recentActivity: mapActivityFeed(recentActivity) };
};

const buildDoctorDashboardView = ({ statistics, recentActivity, latestRecords, reports }) => {
  const stats = [
    { key: "lectures", label: "محاضراتي", value: statistics.lectures.total },
    { key: "quizzes", label: "اختباراتي", value: statistics.quizzes.total },
    { key: "uploads", label: "الملفات المرفوعة", value: statistics.uploads.total },
    { key: "attempts", label: "محاولات الطلاب", value: statistics.quizAttempts.total },
    { key: "published", label: "محاضرات منشورة", value: statistics.lectures.published },
    { key: "draft", label: "محاضرات مسودة", value: statistics.lectures.draft },
  ];

  const lecturesPerSubject = reports.lecturesPerSubject
    .filter((row) => row.subjectName)
    .map((row) => ({ label: bilingualText(row.subjectName), value: row.total }));

  const charts = {
    primary: lecturesPerSubject.length
      ? { component: "weekly", key: "lecturesPerSubject", title: "محاضراتي حسب المادة", description: "عدد محاضراتي في كل مادة", data: lecturesPerSubject }
      : null,
    secondary: {
      component: "weekly",
      key: "quizResults",
      title: "نتائج محاولات الطلاب",
      description: "توزيع نتائج محاولات الطلاب على اختباراتي",
      data: [
        { label: "ناجح", value: statistics.quizAttempts.passed },
        { label: "راسب", value: statistics.quizAttempts.failed },
      ],
    },
  };

  const widgets = {
    recentLectures: latestRecords.lectures.map((l) => ({
      id: l._id,
      title: bilingualText(l.title),
      subject: bilingualText(l.assignment?.subject?.name),
      status: l.isPublished ? "منشور" : "مسودة",
    })),
    recentQuizzes: latestRecords.quizzes.map((q) => ({
      id: q._id,
      title: bilingualText(q.title),
      lecture: q.lecture ? bilingualText(q.lecture.title) : "-",
      status: q.isPublished ? "منشور" : "مسودة",
    })),
    recentAttempts: latestRecords.attempts.map((a) => ({
      id: a._id,
      studentName: bilingualText(a.student?.name),
      quizTitle: bilingualText(a.quiz?.title),
      percentage: Math.round(a.percentage || 0),
      status: a.passed ? "ناجح" : "راسب",
    })),
  };

  // Notifications have no doctor-ownership relation in this data model (see
  // doctorScope/getReports comments) — omitted rather than shown unscoped.
  return { role: "doctor", stats, charts, widgets, quickActions: DOCTOR_QUICK_ACTIONS, recentActivity: mapActivityFeed(recentActivity) };
};

const buildDashboardView = (requester, sections) =>
  requester && isDoctor(requester) ? buildDoctorDashboardView(sections) : buildAdminDashboardView(sections);

// ---------------------------------------------------------------------------
// Overview — composes the sections above. Each section is fetched exactly
// once; draftCounts is projected from the already-fetched statistics rather
// than re-querying. Each of getStatistics/getRecentActivity/getReports is
// independently exported so a future caching layer can wrap any one of them
// without touching the others or this composition.
// ---------------------------------------------------------------------------
const getOverview = async (query = {}, requester) => {
  const [statistics, recentActivity, latestRecords, reports, applicationStatus] = await Promise.all([
    getStatistics(requester),
    getRecentActivity({ limit: query.recentActivityLimit }, requester),
    getLatestRecords({ limit: query.latestRecordsLimit }, requester),
    getReports({}, requester),
    getApplicationStatus(),
  ]);

  const doctorScoped = requester && isDoctor(requester);

  const draftCounts = {
    lectures: statistics.lectures.draft,
    quizzes: statistics.quizzes.draft,
    // Notifications have no doctor-ownership relation (see getReports/search
    // comments), so this figure is omitted rather than computed from
    // platform-wide notification counts a doctor should not see.
    notifications: doctorScoped ? null : statistics.notifications.total - statistics.notifications.published,
  };

  return {
    statistics,
    draftCounts,
    recentActivity,
    latestRecords,
    reports,
    applicationStatus,
    // Ready-to-render Dashboard.jsx payload — the frontend reads only this
    // key. The sections above are kept for other/future admin analytics
    // consumers and are not removed.
    dashboard: buildDashboardView(requester, { statistics, recentActivity, latestRecords, reports }),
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
