const mongoose = require("mongoose");

const Student = require("../students/student.model");
const Doctor = require("../doctors/doctor.model");
const DoctorAssignment = require("../doctors/doctorAssignment.model");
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

const { isDoctor, getOwnDoctorId, getOwnAssignmentIds, getOwnLectureIds, getOwnQuizIds } = require("../../utils/doctorScope");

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
    lecturesTotal: [Lecture, { isDeleted: false, _id: { $in: ownLectureIds } }],
    lecturesActive: [Lecture, { isDeleted: false, _id: { $in: ownLectureIds }, isActive: true }],
    lecturesPublished: [Lecture, { isDeleted: false, _id: { $in: ownLectureIds }, isPublished: true }],
    lecturesDraft: [Lecture, { isDeleted: false, _id: { $in: ownLectureIds }, isPublished: false }],
    lecturesVisible: [Lecture, { isDeleted: false, _id: { $in: ownLectureIds }, isVisible: true }],
    lecturesHidden: [Lecture, { isDeleted: false, _id: { $in: ownLectureIds }, isVisible: false }],

    quizzesTotal: [Quiz, { isDeleted: false, _id: { $in: ownQuizIds } }],
    quizzesPublished: [Quiz, { isDeleted: false, _id: { $in: ownQuizIds }, isPublished: true }],
    quizzesDraft: [Quiz, { isDeleted: false, _id: { $in: ownQuizIds }, isPublished: false }],
    quizzesVisible: [Quiz, { isDeleted: false, _id: { $in: ownQuizIds }, isVisible: true }],
    quizzesHidden: [Quiz, { isDeleted: false, _id: { $in: ownQuizIds }, isVisible: false }],

    attemptsTotal: [Attempt, { isDeleted: false, quiz: { $in: ownQuizIds } }],
    attemptsPassed: [Attempt, { isDeleted: false, quiz: { $in: ownQuizIds }, passed: true }],
    attemptsFailed: [
      Attempt,
      { isDeleted: false, quiz: { $in: ownQuizIds }, finishedAt: { $ne: null }, passed: false },
    ],

    uploadsTotal: [Upload, { assignment: { $in: ownAssignmentIds } }],
  };

  const entries = Object.entries(countSpecs);
  const counts = await Promise.all(entries.map(([, [Model, filter]]) => Model.countDocuments(filter)));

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
const getDoctorLatestRecords = async (requester, limit) => {
  const ownDoctorId = await getOwnDoctorId(requester);
  const ownAssignmentIds = await getOwnAssignmentIds(ownDoctorId);
  const ownLectureIds = await getOwnLectureIds(ownDoctorId);
  const ownQuizIds = await getOwnQuizIds(ownDoctorId);

  const [lectures, quizzes, uploads, attempts] = await Promise.all([
    Lecture.find({ isDeleted: false, _id: { $in: ownLectureIds } })
      .select("title assignment isPublished isVisible createdAt")
      .populate({ path: "assignment", populate: [{ path: "subject", select: "name" }, { path: "doctor", select: "name" }] })
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Quiz.find({ isDeleted: false, _id: { $in: ownQuizIds } })
      .select("title lecture totalMarks isPublished createdAt")
      .populate({ path: "lecture", select: "title" })
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Upload.find({ assignment: { $in: ownAssignmentIds } })
      .select("originalName category size url createdAt")
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    // Only finished attempts — an in-progress attempt has no score/result yet
    // and isn't "recent activity" a doctor needs to see.
    Attempt.find({ isDeleted: false, quiz: { $in: ownQuizIds }, finishedAt: { $ne: null } })
      .select("student quiz score percentage passed finishedAt")
      .populate({ path: "student", select: "name" })
      .populate({ path: "quiz", select: "title" })
      .sort("-finishedAt")
      .limit(limit)
      .lean(),
  ]);

  return { lectures, quizzes, uploads, attempts };
};

const getLatestRecords = async ({ limit = DEFAULT_LATEST_RECORDS_LIMIT } = {}, requester) => {
  if (requester && isDoctor(requester)) {
    return getDoctorLatestRecords(requester, limit);
  }

  const [students, doctors, lectures, quizzes, notifications, uploads, subscriptions] = await Promise.all([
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
      .select("title assignment isPublished isVisible createdAt")
      .populate({ path: "assignment", populate: [{ path: "subject", select: "name" }, { path: "doctor", select: "name" }] })
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Quiz.find({ isDeleted: false })
      .select("title lecture totalMarks isPublished createdAt")
      .populate({ path: "lecture", select: "title assignment", populate: { path: "assignment", populate: { path: "subject", select: "name" } } })
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Notification.find({ isDeleted: false })
      .select("title type targetAudience isPublished createdAt")
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    Upload.find({})
      .select("originalName category size url createdAt")
      .sort("-createdAt")
      .limit(limit)
      .lean(),
    // Subscription = a purchasable plan definition in this system, not a
    // per-student purchase record (no such model exists yet). "Recent
    // subscriptions" therefore lists recently added/updated plans.
    Subscription.find({ isDeleted: false })
      .select("name price currency isActive createdAt")
      .sort("-createdAt")
      .limit(limit)
      .lean(),
  ]);

  return { students, doctors, lectures, quizzes, notifications, uploads, subscriptions };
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

const getDoctorRecentActivity = async (requester, limit, rangeFilter) => {
  const ownDoctorId = await getOwnDoctorId(requester);
  const ownAssignmentIds = await getOwnAssignmentIds(ownDoctorId);
  const ownLectureIds = await getOwnLectureIds(ownDoctorId);
  const ownQuizIds = await getOwnQuizIds(ownDoctorId);

  const [lectures, quizzes, uploads] = await Promise.all([
    Lecture.find({ isDeleted: false, _id: { $in: ownLectureIds }, ...rangeFilter("updatedAt") })
      .select("title isPublished createdBy createdAt updatedAt")
      .sort("-updatedAt")
      .limit(limit)
      .lean(),
    Quiz.find({ isDeleted: false, _id: { $in: ownQuizIds }, ...rangeFilter("updatedAt") })
      .select("title isPublished createdBy createdAt updatedAt")
      .sort("-updatedAt")
      .limit(limit)
      .lean(),
    Upload.find({ assignment: { $in: ownAssignmentIds }, ...rangeFilter("createdAt") })
      .select("originalName category createdBy createdAt")
      .sort("-createdAt")
      .limit(limit)
      .lean(),
  ]);

  const items = [
    ...lectures.map((d) => toActivityItem(d, ACTIVITY_TYPES.LECTURE, "title")),
    ...quizzes.map((d) => toActivityItem(d, ACTIVITY_TYPES.QUIZ, "title")),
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
  ];

  items.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return items.slice(0, limit).map(({ updatedAt, ...rest }) => rest);
};

const getRecentActivity = async ({ limit = DEFAULT_RECENT_ACTIVITY_LIMIT, dateFrom, dateTo } = {}, requester) => {
  const updatedAtRange = {};

  if (dateFrom) {
    updatedAtRange.$gte = new Date(dateFrom);
  }

  if (dateTo) {
    updatedAtRange.$lte = new Date(dateTo);
  }

  const hasRange = Object.keys(updatedAtRange).length > 0;
  const rangeFilter = (field) => (hasRange ? { [field]: updatedAtRange } : {});

  if (requester && isDoctor(requester)) {
    return getDoctorRecentActivity(requester, limit, rangeFilter);
  }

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

// Doctor-scoped reports: lectures/quizzes per subject and quiz performance
// are restricted to the caller's own lectures/quizzes. studentsPerStage,
// subjectsPerStage, and doctorsPerSubject are platform-wide reference data
// with no doctor-ownership relation and are intentionally omitted — never
// derived from (or influenced by) the `doctor` query param.
const getDoctorReports = async (requester, { subject, dateFrom, dateTo }) => {
  const ownDoctorId = await getOwnDoctorId(requester);
  const assignmentFilter = { doctor: ownDoctorId };
  if (subject) assignmentFilter.subject = toObjectId(subject);
  const ownAssignmentIds = await DoctorAssignment.find(assignmentFilter).distinct("_id");
  const ownLectureIds = await Lecture.find({ assignment: { $in: ownAssignmentIds }, isDeleted: false }).distinct("_id");
  const ownQuizIds = await Quiz.find({ lecture: { $in: ownLectureIds }, isDeleted: false }).distinct("_id");

  const subjects = await Subject.find({ isDeleted: false }).select("name").lean();
  const subjectMap = new Map(subjects.map((s) => [s._id.toString(), s.name]));

  const lectureMatch = { isDeleted: false, assignment: { $in: ownAssignmentIds } };
  const quizMatch = { isDeleted: false, lecture: { $in: ownLectureIds } };
  const attemptMatch = { isDeleted: false, finishedAt: { $ne: null }, quiz: { $in: ownQuizIds } };

  if (dateFrom) {
    attemptMatch.finishedAt.$gte = new Date(dateFrom);
  }

  if (dateTo) {
    attemptMatch.finishedAt.$lte = new Date(dateTo);
  }

  const [lecturesPerSubjectAgg, quizzesPerSubjectAgg, quizPerformanceAgg] = await Promise.all([
    Lecture.aggregate([
      { $match: lectureMatch },
      { $lookup: { from: "doctorassignments", localField: "assignment", foreignField: "_id", as: "assignmentDoc" } },
      { $unwind: "$assignmentDoc" },
      {
        $group: {
          _id: "$assignmentDoc.subject",
          total: { $sum: 1 },
          published: { $sum: { $cond: ["$isPublished", 1, 0] } },
          draft: { $sum: { $cond: ["$isPublished", 0, 1] } },
        },
      },
    ]),
    Quiz.aggregate([
      { $match: quizMatch },
      { $lookup: { from: "lectures", localField: "lecture", foreignField: "_id", as: "lectureDoc" } },
      { $unwind: "$lectureDoc" },
      { $lookup: { from: "doctorassignments", localField: "lectureDoc.assignment", foreignField: "_id", as: "assignmentDoc" } },
      { $unwind: "$assignmentDoc" },
      {
        $group: {
          _id: "$assignmentDoc.subject",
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

const getReports = async ({ stage, subject, doctor, dateFrom, dateTo } = {}, requester) => {
  if (requester && isDoctor(requester)) {
    return getDoctorReports(requester, { subject, dateFrom, dateTo });
  }

  const [stages, subjects] = await Promise.all([
    Stage.find({ isDeleted: false }).select("name").lean(),
    Subject.find({ isDeleted: false }).select("name").lean(),
  ]);

  const stageMap = new Map(stages.map((s) => [s._id.toString(), s.name]));
  const subjectMap = new Map(subjects.map((s) => [s._id.toString(), s.name]));

  const studentMatch = { isDeleted: false };
  const subjectMatch = { isDeleted: false };
  const assignmentMatch = {};
  const attemptMatch = { isDeleted: false, finishedAt: { $ne: null } };

  if (stage) {
    studentMatch.stage = toObjectId(stage);
    subjectMatch.stage = toObjectId(stage);
    assignmentMatch.stage = toObjectId(stage);
  }

  if (subject) {
    assignmentMatch.subject = toObjectId(subject);
  }

  if (doctor) {
    assignmentMatch.doctor = toObjectId(doctor);
  }

  const scopedAssignmentIds = await DoctorAssignment.find(assignmentMatch).distinct("_id");
  const scopedLectureIds = await Lecture.find({
    assignment: { $in: scopedAssignmentIds },
    isDeleted: false,
  }).distinct("_id");
  const lectureMatch = { isDeleted: false, _id: { $in: scopedLectureIds } };
  const quizMatch = { isDeleted: false, lecture: { $in: scopedLectureIds } };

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
    DoctorAssignment.aggregate([
      { $match: assignmentMatch },
      { $group: { _id: "$subject", doctors: { $addToSet: "$doctor" } } },
      { $project: { count: { $size: "$doctors" } } },
    ]),
    Lecture.aggregate([
      { $match: lectureMatch },
      { $lookup: { from: "doctorassignments", localField: "assignment", foreignField: "_id", as: "assignmentDoc" } },
      { $unwind: "$assignmentDoc" },
      {
        $group: {
          _id: "$assignmentDoc.subject",
          total: { $sum: 1 },
          published: { $sum: { $cond: ["$isPublished", 1, 0] } },
          draft: { $sum: { $cond: ["$isPublished", 0, 1] } },
        },
      },
    ]),
    Quiz.aggregate([
      { $match: quizMatch },
      { $lookup: { from: "lectures", localField: "lecture", foreignField: "_id", as: "lectureDoc" } },
      { $unwind: "$lectureDoc" },
      { $lookup: { from: "doctorassignments", localField: "lectureDoc.assignment", foreignField: "_id", as: "assignmentDoc" } },
      { $unwind: "$assignmentDoc" },
      {
        $group: {
          _id: "$assignmentDoc.subject",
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

  let ownDoctorId = null;
  let ownLectureIds = null;
  let ownQuizIds = null;

  if (doctorScoped) {
    ownDoctorId = await getOwnDoctorId(requester);
    ownLectureIds = await getOwnLectureIds(ownDoctorId);
    ownQuizIds = await getOwnQuizIds(ownDoctorId);
  }

  const queryResults = await Promise.all(
    groupEntries.map(([group, { Model, fields, select }]) => {
      const filter = {
        isDeleted: false,
        ...buildBilingualFilter(q, fields),
        ...buildStatusFilter(group, status),
      };

      if (doctorScoped && group === SEARCH_TYPES.LECTURES) {
        filter._id = { $in: ownLectureIds };
      }

      if (doctorScoped && group === SEARCH_TYPES.QUIZZES) {
        filter._id = { $in: ownQuizIds };
      }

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
