// Base per-model manifests for src/utils/serialize.js — one "one-hop" shape
// per model (own bilingual fields + direct relations), matching the
// original ref-field naming exactly. Services compose these at each call
// site (spreading in extra `nested.x` entries for arrays, or swapping in a
// deeper relation manifest) exactly the way each query chooses its own
// include depth/field-selection — there is no single "correct" global
// depth, so this file only provides the reusable pieces.

const ROLE_MANIFEST = {};

const USER_MANIFEST = {
  relations: {
    roleId: { key: "role", manifest: ROLE_MANIFEST },
  },
};

const STAGE_MANIFEST = {
  bilingual: ["name", "description"],
};

const SUBJECT_MANIFEST = {
  bilingual: ["name", "description"],
  relations: {
    stageId: { key: "stage", manifest: STAGE_MANIFEST },
  },
};

// Shallow doctor shape (no back-reference to its own assignments) — this is
// what gets nested under DoctorAssignment.doctor / Lecture...assignment.doctor
// etc. A full doctor-with-assignments response is composed at the doctor
// service call site by spreading this and adding `nested.assignments`.
const DOCTOR_MANIFEST = {
  bilingual: ["name", "description"],
  relations: {
    userId: { key: "user", manifest: USER_MANIFEST },
  },
};

const DOCTOR_ASSIGNMENT_MANIFEST = {
  relations: {
    doctorId: { key: "doctor", manifest: DOCTOR_MANIFEST },
    stageId: { key: "stage", manifest: STAGE_MANIFEST },
    subjectId: { key: "subject", manifest: SUBJECT_MANIFEST },
  },
};

const STUDENT_MANIFEST = {
  bilingual: ["name", "description"],
  relations: {
    userId: { key: "user", manifest: USER_MANIFEST },
    stageId: { key: "stage", manifest: STAGE_MANIFEST },
  },
};

const LECTURE_MANIFEST = {
  bilingual: ["title", "description"],
  relations: {
    assignmentId: { key: "assignment", manifest: DOCTOR_ASSIGNMENT_MANIFEST },
  },
};

const UPLOAD_MANIFEST = {
  relations: {
    uploadedById: { key: "uploadedBy", manifest: USER_MANIFEST },
    assignmentId: { key: "assignment", manifest: DOCTOR_ASSIGNMENT_MANIFEST },
  },
};

const QUIZ_MANIFEST = {
  bilingual: ["title", "description"],
  relations: {
    lectureId: { key: "lecture", manifest: LECTURE_MANIFEST },
  },
};

const ANSWER_MANIFEST = {
  bilingual: ["text"],
};

const QUESTION_MANIFEST = {
  bilingual: ["text", "explanation"],
  relations: {
    quizId: { key: "quiz", manifest: QUIZ_MANIFEST },
  },
  nested: {
    answers: ANSWER_MANIFEST,
  },
};

const ATTEMPT_ANSWER_MANIFEST = {
  relations: {
    questionId: { key: "question", manifest: QUESTION_MANIFEST },
    selectedAnswerId: { key: "selectedAnswer", manifest: ANSWER_MANIFEST },
  },
};

const ATTEMPT_MANIFEST = {
  relations: {
    studentId: { key: "student", manifest: STUDENT_MANIFEST },
    quizId: { key: "quiz", manifest: QUIZ_MANIFEST },
  },
  nested: {
    answers: ATTEMPT_ANSWER_MANIFEST,
  },
};

const NOTIFICATION_MANIFEST = {
  bilingual: ["title", "body"],
  relations: {
    audienceStageId: { key: "audienceStage", manifest: STAGE_MANIFEST },
  },
};

const SUBSCRIPTION_MANIFEST = {
  bilingual: ["name", "description"],
};

const SETTING_MANIFEST = {};

module.exports = {
  ROLE_MANIFEST,
  USER_MANIFEST,
  STAGE_MANIFEST,
  SUBJECT_MANIFEST,
  DOCTOR_MANIFEST,
  DOCTOR_ASSIGNMENT_MANIFEST,
  STUDENT_MANIFEST,
  LECTURE_MANIFEST,
  UPLOAD_MANIFEST,
  QUIZ_MANIFEST,
  ANSWER_MANIFEST,
  QUESTION_MANIFEST,
  ATTEMPT_ANSWER_MANIFEST,
  ATTEMPT_MANIFEST,
  NOTIFICATION_MANIFEST,
  SUBSCRIPTION_MANIFEST,
  SETTING_MANIFEST,
};
