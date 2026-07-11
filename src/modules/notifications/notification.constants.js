const NOTIFICATION_TYPES = {
  GENERAL: "general",
  LECTURE: "lecture",
  QUIZ: "quiz",
  SUBSCRIPTION: "subscription",
  UPDATE: "update",
  PROMOTION: "promotion",
  CUSTOM: "custom",
};

const TARGET_AUDIENCE_TYPES = {
  ALL: "all",
  STUDENTS: "students",
  DOCTORS: "doctors",
  SPECIFIC_STAGE: "specific_stage",
  SPECIFIC_SUBSCRIPTION: "specific_subscription",
  SPECIFIC_USERS: "specific_users",
};

const SEARCHABLE_FIELDS = ["title.ar", "title.en", "body.ar", "body.en"];

module.exports = { NOTIFICATION_TYPES, TARGET_AUDIENCE_TYPES, SEARCHABLE_FIELDS };
