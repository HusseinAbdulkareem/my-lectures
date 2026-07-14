const Attempt = require("./attempt.model");
const Quiz = require("../quizzes/quiz.model");
const Question = require("../questions/question.model");
const Student = require("../students/student.model");
const ApiError = require("../../utils/ApiError");
const { isAdmin, isDoctor, getOwnDoctorId, getOwnQuizIds } = require("../../utils/doctorScope");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { paginate } = require("../../utils/queryBuilder");

const STUDENT_POPULATE = { path: "student", populate: { path: "user", select: "name email" } };
const QUIZ_LECTURE_POPULATE = {
  path: "quiz",
  populate: { path: "lecture", populate: { path: "assignment", select: "doctor" } },
};

const getOwnStudentProfile = async (userId) => {
  const student = await Student.findOne({ user: userId, isActive: true, isDeleted: false });

  if (!student) {
    throw ApiError.notFound("No student profile is linked to your account");
  }

  return student;
};

const MAX_START_RETRIES = 5;

const startAttempt = async (quizId, userId) => {
  const quiz = await Quiz.findOne({
    _id: quizId,
    isDeleted: false,
    isActive: true,
    isVisible: true,
    isPublished: true,
  }).populate({ path: "lecture", select: "assignment", populate: { path: "assignment", select: "stage" } });

  if (!quiz) {
    throw ApiError.notFound("Quiz not found");
  }

  const now = new Date();

  if (quiz.startDate && now < quiz.startDate) {
    throw ApiError.badRequest("This quiz has not started yet");
  }

  if (quiz.endDate && now > quiz.endDate) {
    throw ApiError.badRequest("This quiz has already ended");
  }

  const studentProfile = await getOwnStudentProfile(userId);

  // A student may only attempt quizzes belonging to their own enrolled
  // stage, even if the quiz is otherwise published/active/visible.
  const quizStageId = quiz.lecture?.assignment?.stage;

  if (!quizStageId || String(quizStageId) !== String(studentProfile.stage)) {
    throw ApiError.notFound("Quiz not found");
  }

  // Atomic against concurrent start-attempt races: the unique index on
  // {student, quiz, attemptNumber} (attempt.model.js) guarantees two
  // concurrent requests can never be persisted with the same attemptNumber,
  // and re-reading the count on every retry (rather than trusting the first
  // read) guarantees maxAttempts can never be exceeded either — a request
  // that loses the race simply recomputes the count, which now reflects the
  // winner's insert, and re-checks the limit against that fresh value.
  for (let retry = 0; retry < MAX_START_RETRIES; retry += 1) {
    const previousAttempts = await Attempt.countDocuments({ quiz: quizId, student: studentProfile._id });

    if (quiz.maxAttempts && previousAttempts >= quiz.maxAttempts) {
      throw ApiError.badRequest("Maximum number of attempts reached for this quiz");
    }

    try {
      return await Attempt.create({
        student: studentProfile._id,
        quiz: quizId,
        attemptNumber: previousAttempts + 1,
        startedAt: now,
        createdBy: userId,
        updatedBy: userId,
      });
    } catch (err) {
      const isDuplicateAttemptNumber = err?.code === 11000;

      if (!isDuplicateAttemptNumber || retry === MAX_START_RETRIES - 1) {
        throw err;
      }
      // Another concurrent request took this attemptNumber first — loop
      // around and retry with a freshly-read count.
    }
  }

  throw ApiError.conflict("Could not start this attempt due to a concurrent request — please try again");
};

const submitAttempt = async (attemptId, userId, submittedAnswers) => {
  // Populated up front (rather than left as a bare ObjectId) so the response
  // built at the end of this function matches getAttemptResult's shape
  // exactly, without a second full re-fetch of the attempt.
  const attempt = await Attempt.findOne({ _id: attemptId, isDeleted: false }).populate(STUDENT_POPULATE);

  if (!attempt) {
    throw ApiError.notFound("Attempt not found");
  }

  const studentProfile = await getOwnStudentProfile(userId);

  if (String(attempt.student._id) !== String(studentProfile._id)) {
    throw ApiError.forbidden("You do not have access to this attempt");
  }

  if (attempt.finishedAt) {
    throw ApiError.badRequest("This attempt has already been submitted");
  }

  const quiz = await Quiz.findById(attempt.quiz);
  const questions = await Question.find({ quiz: attempt.quiz, isDeleted: false });
  const questionMap = new Map(questions.map((question) => [question._id.toString(), question]));

  let score = 0;

  const gradedAnswers = submittedAnswers.map(({ question, selectedAnswer }) => {
    const questionDoc = questionMap.get(question);

    if (!questionDoc) {
      throw ApiError.badRequest(`Question ${question} does not belong to this quiz`);
    }

    const answerSub = selectedAnswer ? questionDoc.answers.id(selectedAnswer) : null;
    const isCorrect = Boolean(answerSub && answerSub.isCorrect);
    const marksAwarded = isCorrect ? questionDoc.marks : 0;

    score += marksAwarded;

    return { question, selectedAnswer: selectedAnswer || null, isCorrect, marksAwarded };
  });

  const totalMarks = quiz.totalMarks > 0 ? quiz.totalMarks : questions.reduce((sum, q) => sum + q.marks, 0);
  const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;
  const passed = percentage >= (quiz.passingScore || 0);

  attempt.answers = gradedAnswers;
  attempt.score = score;
  attempt.percentage = percentage;
  attempt.passed = passed;
  attempt.finishedAt = new Date();
  attempt.duration = Math.round((attempt.finishedAt - attempt.startedAt) / 1000);
  attempt.updatedBy = userId;

  await attempt.save();

  // Builds the exact same response shape as getAttemptResult's
  // manager=false/owner=true path — the only path reachable here, since the
  // caller is always the submitting student — without a second full
  // re-fetch of the attempt or a second Question query.
  if (!quiz.showResultImmediately) {
    return {
      _id: attempt._id,
      quiz: quiz._id,
      student: attempt.student,
      attemptNumber: attempt.attemptNumber,
      finishedAt: attempt.finishedAt,
      status: "submitted",
    };
  }

  return {
    _id: attempt._id,
    quiz: quiz._id,
    student: attempt.student,
    attemptNumber: attempt.attemptNumber,
    score: attempt.score,
    percentage: attempt.percentage,
    passed: attempt.passed,
    startedAt: attempt.startedAt,
    finishedAt: attempt.finishedAt,
    duration: attempt.duration,
    answers: attempt.answers.map((answer) => buildAnswerDetail(answer, questionMap, quiz.showCorrectAnswers)),
  };
};

const buildAnswerDetail = (attemptAnswer, questionMap, revealCorrectAnswers) => {
  const question = questionMap.get(attemptAnswer.question.toString());

  const detail = {
    question: question ? { _id: question._id, text: question.text, marks: question.marks } : attemptAnswer.question,
    selectedAnswer: attemptAnswer.selectedAnswer,
    isCorrect: attemptAnswer.isCorrect,
    marksAwarded: attemptAnswer.marksAwarded,
  };

  if (revealCorrectAnswers && question) {
    const correct = question.answers.find((answer) => answer.isCorrect);
    detail.correctAnswer = correct ? { _id: correct._id, text: correct.text } : null;
  }

  return detail;
};

// Single source of truth for what a caller is allowed to see about an attempt —
// reused by both the submit response and GET /attempts/:id.
const getAttemptResult = async (attemptId, requester) => {
  const attempt = await Attempt.findOne({ _id: attemptId, isDeleted: false })
    .populate(QUIZ_LECTURE_POPULATE)
    .populate(STUDENT_POPULATE);

  if (!attempt) {
    throw ApiError.notFound("Attempt not found");
  }

  let manager = isAdmin(requester);

  if (!manager && isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const quizLecture = attempt.quiz && attempt.quiz.lecture;
    const ownsAttempt = Boolean(
      quizLecture?.assignment?.doctor && String(quizLecture.assignment.doctor) === String(ownDoctorId)
    );

    if (!ownsAttempt) {
      throw ApiError.forbidden("You do not have access to this attempt");
    }

    manager = true;
  }

  const owner =
    !manager &&
    attempt.student &&
    attempt.student.user &&
    attempt.student.user._id.toString() === requester.id;

  if (!manager && !owner) {
    throw ApiError.forbidden("You do not have access to this attempt");
  }

  const quiz = attempt.quiz;
  const student = attempt.student;

  if (!attempt.finishedAt) {
    return {
      _id: attempt._id,
      quiz: quiz._id,
      student,
      attemptNumber: attempt.attemptNumber,
      startedAt: attempt.startedAt,
      status: "in-progress",
    };
  }

  if (!manager && !quiz.showResultImmediately) {
    return {
      _id: attempt._id,
      quiz: quiz._id,
      student,
      attemptNumber: attempt.attemptNumber,
      finishedAt: attempt.finishedAt,
      status: "submitted",
    };
  }

  const questions = await Question.find({ _id: { $in: attempt.answers.map((a) => a.question) } });
  const questionMap = new Map(questions.map((question) => [question._id.toString(), question]));

  const revealCorrectAnswers = manager || quiz.showCorrectAnswers;

  return {
    _id: attempt._id,
    quiz: quiz._id,
    student,
    attemptNumber: attempt.attemptNumber,
    score: attempt.score,
    percentage: attempt.percentage,
    passed: attempt.passed,
    startedAt: attempt.startedAt,
    finishedAt: attempt.finishedAt,
    duration: attempt.duration,
    answers: attempt.answers.map((answer) => buildAnswerDetail(answer, questionMap, revealCorrectAnswers)),
  };
};

const listAttempts = async (query, requester) => {
  const { page, limit, skip } = getPaginationParams(query);
  const sort = buildSortQuery(query.sort, "-startedAt");
  const filter = { isDeleted: false };

  if (isAdmin(requester)) {
    if (query.student !== undefined) {
      filter.student = query.student;
    }

    if (query.quiz !== undefined) {
      filter.quiz = query.quiz;
    }
  } else if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownQuizIds = await getOwnQuizIds(ownDoctorId);

    if (query.quiz !== undefined) {
      const requestedIsOwn = ownQuizIds.some((quizId) => quizId.toString() === query.quiz.toString());

      if (!requestedIsOwn) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }

      filter.quiz = query.quiz;
    } else {
      filter.quiz = { $in: ownQuizIds };
    }

    // A doctor may narrow the results by student, but only within attempts
    // that already belong to their own quizzes (filter.quiz set above).
    if (query.student !== undefined) {
      filter.student = query.student;
    }
  } else {
    const studentProfile = await Student.findOne({ user: requester.id, isActive: true, isDeleted: false });

    if (!studentProfile) {
      return { results: [], meta: buildPaginationMeta(page, limit, 0) };
    }

    filter.student = studentProfile._id;

    if (query.quiz !== undefined) {
      filter.quiz = query.quiz;
    }
  }

  if (query.passed !== undefined) {
    filter.passed = query.passed;
  }

  const { results, totalResults } = await paginate(Attempt, {
    filter,
    sort,
    skip,
    limit,
    populate: ["quiz", STUDENT_POPULATE],
  });

  return { results, meta: buildPaginationMeta(page, limit, totalResults) };
};

module.exports = { startAttempt, submitAttempt, getAttemptResult, listAttempts };
