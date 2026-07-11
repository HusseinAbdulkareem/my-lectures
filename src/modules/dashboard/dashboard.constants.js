const DEFAULT_LATEST_RECORDS_LIMIT = 5;
const MAX_LATEST_RECORDS_LIMIT = 20;

const DEFAULT_RECENT_ACTIVITY_LIMIT = 10;
const MAX_RECENT_ACTIVITY_LIMIT = 50;

const DEFAULT_SEARCH_LIMIT = 5;
const MAX_SEARCH_LIMIT = 20;
const MIN_SEARCH_LENGTH = 2;

const SEARCH_TYPES = {
  STUDENTS: "students",
  DOCTORS: "doctors",
  SUBJECTS: "subjects",
  LECTURES: "lectures",
  QUIZZES: "quizzes",
  NOTIFICATIONS: "notifications",
  SUBSCRIPTIONS: "subscriptions",
};

const ACTIVITY_TYPES = {
  STUDENT: "student",
  DOCTOR: "doctor",
  LECTURE: "lecture",
  QUIZ: "quiz",
  NOTIFICATION: "notification",
  UPLOAD: "upload",
  SUBSCRIPTION: "subscription",
};

const ACTIVITY_ACTIONS = {
  CREATED: "created",
  UPDATED: "updated",
  PUBLISHED: "published",
  UPLOADED: "uploaded",
};

const SEARCH_STATUS_VALUES = ["active", "inactive", "published", "draft"];

module.exports = {
  DEFAULT_LATEST_RECORDS_LIMIT,
  MAX_LATEST_RECORDS_LIMIT,
  DEFAULT_RECENT_ACTIVITY_LIMIT,
  MAX_RECENT_ACTIVITY_LIMIT,
  DEFAULT_SEARCH_LIMIT,
  MAX_SEARCH_LIMIT,
  MIN_SEARCH_LENGTH,
  SEARCH_TYPES,
  ACTIVITY_TYPES,
  ACTIVITY_ACTIONS,
  SEARCH_STATUS_VALUES,
};
