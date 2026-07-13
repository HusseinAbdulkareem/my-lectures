require("../config/env");

const mongoose = require("mongoose");

const connectDB = require("../config/database");
const Doctor = require("../modules/doctors/doctor.model");
const DoctorAssignment = require("../modules/doctors/doctorAssignment.model");
const Stage = require("../modules/stages/stage.model");
const Subject = require("../modules/subjects/subject.model");
const Lecture = require("../modules/lectures/lecture.model");
const Quiz = require("../modules/quizzes/quiz.model");
const Upload = require("../modules/uploads/upload.model");

const keyFor = (doctor, stage, subject) => `${doctor}:${stage}:${subject}`;

const runMigration = async () => {
  await connectDB();

  const [rawDoctors, rawLectures, stageIds, subjects] = await Promise.all([
    Doctor.collection.find({}).toArray(),
    Lecture.collection.find({}).toArray(),
    Stage.distinct("_id"),
    Subject.find({}, "_id stage").lean(),
  ]);

  const validStages = new Set(stageIds.map(String));
  const subjectMap = new Map(subjects.map((subject) => [String(subject._id), subject]));
  const assignmentTriples = new Map();

  rawDoctors.forEach((doctor) => {
    (doctor.subjects || []).forEach((subjectId) => {
      const subject = subjectMap.get(String(subjectId));
      if (subject?.stage) {
        assignmentTriples.set(keyFor(doctor._id, subject.stage, subject._id), {
          doctor: doctor._id,
          stage: subject.stage,
          subject: subject._id,
        });
      }
    });
  });

  rawLectures.forEach((lecture) => {
    if (lecture.assignment) return;
    if (!lecture.doctor || !lecture.stage || !lecture.subject) {
      throw new Error(`Lecture ${lecture._id} has neither an assignment nor complete legacy ownership`);
    }
    if (!validStages.has(String(lecture.stage)) || !subjectMap.has(String(lecture.subject))) {
      throw new Error(`Lecture ${lecture._id} references a missing stage or subject`);
    }
    assignmentTriples.set(keyFor(lecture.doctor, lecture.stage, lecture.subject), {
      doctor: lecture.doctor,
      stage: lecture.stage,
      subject: lecture.subject,
    });
  });

  if (assignmentTriples.size) {
    await DoctorAssignment.bulkWrite(
      [...assignmentTriples.values()].map((assignment) => ({
        updateOne: {
          filter: assignment,
          update: { $setOnInsert: assignment },
          upsert: true,
        },
      }))
    );
  }

  const assignments = await DoctorAssignment.find().lean();
  const assignmentByKey = new Map(
    assignments.map((assignment) => [keyFor(assignment.doctor, assignment.stage, assignment.subject), assignment])
  );
  const validAssignmentIds = new Set(assignments.map((assignment) => String(assignment._id)));
  const lectureAssignmentById = new Map();
  let lecturesMigrated = 0;

  const lectureOperations = rawLectures.map((lecture) => {
    let assignmentId = lecture.assignment;
    if (!assignmentId) {
      const assignment = assignmentByKey.get(keyFor(lecture.doctor, lecture.stage, lecture.subject));
      if (!assignment) throw new Error(`No assignment could be resolved for lecture ${lecture._id}`);
      assignmentId = assignment._id;
      lecturesMigrated += 1;
    }
    if (!validAssignmentIds.has(String(assignmentId))) {
      throw new Error(`Lecture ${lecture._id} references a missing assignment`);
    }
    lectureAssignmentById.set(String(lecture._id), assignmentId);
    return {
      updateOne: {
        filter: { _id: lecture._id },
        update: { $set: { assignment: assignmentId }, $unset: { doctor: "", stage: "", subject: "" } },
      },
    };
  });

  if (lectureOperations.length) await Lecture.collection.bulkWrite(lectureOperations);

  const rawQuizzes = await Quiz.collection.find({}).toArray();
  const invalidQuiz = rawQuizzes.find(
    (quiz) => !quiz.lecture || !lectureAssignmentById.has(String(quiz.lecture))
  );
  if (invalidQuiz) {
    throw new Error(`Quiz ${invalidQuiz._id} has no migrated lecture ownership`);
  }
  if (rawQuizzes.length) {
    await Quiz.collection.updateMany({}, { $unset: { doctor: "", stage: "", subject: "" } });
  }

  const assignmentByUploadKey = new Map();
  rawLectures.forEach((lecture) => {
    const assignmentId = lectureAssignmentById.get(String(lecture._id));
    [lecture.thumbnail, lecture.video, lecture.pdf, ...(lecture.attachments || [])]
      .filter((file) => file?.key)
      .forEach((file) => assignmentByUploadKey.set(file.key, assignmentId));
  });

  let uploadsLinked = 0;
  const uploadOperations = [...assignmentByUploadKey.entries()].map(([key, assignment]) => ({
    updateOne: {
      filter: { key, assignment: { $exists: false } },
      update: { $set: { assignment } },
    },
  }));
  if (uploadOperations.length) {
    const result = await Upload.collection.bulkWrite(uploadOperations, { ordered: false });
    uploadsLinked = result.modifiedCount;
  }

  await Doctor.collection.updateMany({}, { $unset: { subjects: "", stages: "" } });

  const [lectureCount, assignedLectureCount, unresolvedUploads, duplicateAssignments, validDoctorIds] = await Promise.all([
    Lecture.collection.countDocuments({}),
    Lecture.collection.countDocuments({ assignment: { $in: assignments.map(({ _id }) => _id) } }),
    Upload.collection.countDocuments({ assignment: { $exists: false } }),
    DoctorAssignment.aggregate([
      { $group: { _id: { doctor: "$doctor", stage: "$stage", subject: "$subject" }, count: { $sum: 1 } } },
      { $match: { count: { $gt: 1 } } },
    ]),
    Doctor.distinct("_id"),
  ]);

  const validDoctors = new Set(validDoctorIds.map(String));
  const invalidAssignment = assignments.find(
    (assignment) =>
      !validDoctors.has(String(assignment.doctor)) ||
      !validStages.has(String(assignment.stage)) ||
      !subjectMap.has(String(assignment.subject))
  );

  if (assignedLectureCount !== lectureCount || duplicateAssignments.length || invalidAssignment) {
    throw new Error("Doctor assignment migration verification failed");
  }

  return {
    assignments: assignments.length,
    lectures: lectureCount,
    lecturesMigrated,
    lecturesAlreadyMigrated: lectureCount - lecturesMigrated,
    quizzesVerified: rawQuizzes.length,
    uploadsLinked,
    unresolvedLegacyUploads: unresolvedUploads,
  };
};

runMigration()
  .then(async (summary) => {
    console.log("Doctor assignment migration verified:", summary);
    await mongoose.disconnect();
  })
  .catch(async (error) => {
    console.error("Doctor assignment migration failed:", error);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
