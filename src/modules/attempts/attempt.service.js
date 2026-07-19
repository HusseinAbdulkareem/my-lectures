const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { isAdmin, isDoctor, getOwnDoctorId, getOwnQuizIds } = require("../../utils/doctorScope");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { paginate } = require("../../utils/queryBuilder");
const { serialize } = require("../../utils/serialize");
const { STUDENT_MANIFEST, ATTEMPT_MANIFEST } = require("../../utils/serializeManifests");

const STUDENT_INCLUDE = { student: { include: { user: { select: { name: true, email: true } } } } };
const LIST_INCLUDE = { quiz: true, ...STUDENT_INCLUDE };
const SORTABLE_FIELDS = [
  "id", "studentId", "quizId", "attemptNumber", "score", "percentage", "passed",
  "startedAt", "finishedAt", "duration",
  "isActive", "isVisible", "isDeleted", "createdBy", "updatedBy", "createdAt", "updatedAt",
];

const getOwnStudentProfile = async (userId) => {
  const student = await prisma.student.findFirst({ where: { userId, isActive: true, isDeleted: false } });

  if (!student) {
    throw ApiError.notFound("No student profile is linked to your account");
  }

  return student;
};

const MAX_START_RETRIES = 5;

const startAttempt = async (quizId, userId) => {
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, isDeleted: false, isActive: true, isVisible: true, isPublished: true },
    include: { lecture: { select: { assignment: { select: { stageId: true } } } } },
  });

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
  const quizStageId = quiz.lecture?.assignment?.stageId;

  if (!quizStageId || quizStageId !== studentProfile.stageId) {
    throw ApiError.notFound("Quiz not found");
  }

  // Atomic against concurrent start-attempt races: the unique constraint on
  // {studentId, quizId, attemptNumber} (schema.prisma) guarantees two
  // concurrent requests can never be persisted with the same attemptNumber,
  // and re-reading the count on every retry (rather than trusting the first
  // read) guarantees maxAttempts can never be exceeded either — a request
  // that loses the race simply recomputes the count, which now reflects the
  // winner's insert, and re-checks the limit against that fresh value.
  for (let retry = 0; retry < MAX_START_RETRIES; retry += 1) {
    const previousAttempts = await prisma.attempt.count({ where: { quizId, studentId: studentProfile.id } });

    if (quiz.maxAttempts && previousAttempts >= quiz.maxAttempts) {
      throw ApiError.badRequest("Maximum number of attempts reached for this quiz");
    }

    try {
      const attempt = await prisma.attempt.create({
        data: {
          studentId: studentProfile.id,
          quizId,
          attemptNumber: previousAttempts + 1,
          startedAt: now,
          createdBy: userId,
          updatedBy: userId,
        },
      });

      return serialize(attempt, ATTEMPT_MANIFEST);
    } catch (err) {
      const isDuplicateAttemptNumber = err?.code === "P2002";

      if (!isDuplicateAttemptNumber || retry === MAX_START_RETRIES - 1) {
        throw err;
      }
      // Another concurrent request took this attemptNumber first — loop
      // around and retry with a freshly-read count.
    }
  }

  throw ApiError.conflict("Could not start this attempt due to a concurrent request — please try again");
};

const buildAnswerDetail = (attemptAnswer, questionMap, revealCorrectAnswers) => {
  const question = questionMap.get(attemptAnswer.questionId);

  const detail = {
    question: question ? { _id: question.id, text: { ar: question.textAr, en: question.textEn }, marks: question.marks } : attemptAnswer.questionId,
    selectedAnswer: attemptAnswer.selectedAnswerId,
    isCorrect: attemptAnswer.isCorrect,
    marksAwarded: attemptAnswer.marksAwarded,
  };

  if (revealCorrectAnswers && question) {
    const correct = question.answers.find((answer) => answer.isCorrect);
    detail.correctAnswer = correct ? { _id: correct.id, text: { ar: correct.textAr, en: correct.textEn } } : null;
  }

  return detail;
};

const submitAttempt = async (attemptId, userId, submittedAnswers) => {
  // Populated up front (rather than left as a bare id) so the response
  // built at the end of this function matches getAttemptResult's shape
  // exactly, without a second full re-fetch of the attempt.
  const attempt = await prisma.attempt.findFirst({ where: { id: attemptId, isDeleted: false }, include: STUDENT_INCLUDE });

  if (!attempt) {
    throw ApiError.notFound("Attempt not found");
  }

  const studentProfile = await getOwnStudentProfile(userId);

  if (attempt.studentId !== studentProfile.id) {
    throw ApiError.forbidden("You do not have access to this attempt");
  }

  if (attempt.finishedAt) {
    throw ApiError.badRequest("This attempt has already been submitted");
  }

  const quiz = await prisma.quiz.findUnique({ where: { id: attempt.quizId } });
  const questions = await prisma.question.findMany({ where: { quizId: attempt.quizId, isDeleted: false }, include: { answers: true } });
  const questionMap = new Map(questions.map((question) => [question.id, question]));

  let score = 0;

  const gradedAnswers = submittedAnswers.map(({ question, selectedAnswer }) => {
    const questionDoc = questionMap.get(question);

    if (!questionDoc) {
      throw ApiError.badRequest(`Question ${question} does not belong to this quiz`);
    }

    const answerSub = selectedAnswer ? questionDoc.answers.find((answer) => answer.id === selectedAnswer) : null;
    const isCorrect = Boolean(answerSub && answerSub.isCorrect);
    const marksAwarded = isCorrect ? questionDoc.marks : 0;

    score += marksAwarded;

    return { questionId: question, selectedAnswerId: selectedAnswer || null, isCorrect, marksAwarded };
  });

  const totalMarks = quiz.totalMarks > 0 ? quiz.totalMarks : questions.reduce((sum, q) => sum + q.marks, 0);
  const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;
  const passed = percentage >= (quiz.passingScore || 0);
  const finishedAt = new Date();
  const duration = Math.round((finishedAt - attempt.startedAt) / 1000);

  const updatedAttempt = await prisma.$transaction(async (tx) => {
    await tx.attemptAnswer.createMany({
      data: gradedAnswers.map((answer) => ({ attemptId: attempt.id, ...answer })),
    });

    return tx.attempt.update({
      where: { id: attempt.id },
      data: { score, percentage, passed, finishedAt, duration, updatedBy: userId },
    });
  });

  // Builds the exact same response shape as getAttemptResult's
  // manager=false/owner=true path — the only path reachable here, since the
  // caller is always the submitting student — without a second full
  // re-fetch of the attempt or a second Question query.
  if (!quiz.showResultImmediately) {
    return {
      _id: attempt.id,
      quiz: quiz.id,
      student: serialize(attempt.student, STUDENT_MANIFEST),
      attemptNumber: attempt.attemptNumber,
      finishedAt: updatedAttempt.finishedAt,
      status: "submitted",
    };
  }

  return {
    _id: attempt.id,
    quiz: quiz.id,
    student: serialize(attempt.student, STUDENT_MANIFEST),
    attemptNumber: attempt.attemptNumber,
    score: updatedAttempt.score,
    percentage: updatedAttempt.percentage,
    passed: updatedAttempt.passed,
    startedAt: attempt.startedAt,
    finishedAt: updatedAttempt.finishedAt,
    duration: updatedAttempt.duration,
    answers: gradedAnswers.map((answer) => buildAnswerDetail(answer, questionMap, quiz.showCorrectAnswers)),
  };
};

// Single source of truth for what a caller is allowed to see about an attempt —
// reused by both the submit response and GET /attempts/:id.
const getAttemptResult = async (attemptId, requester) => {
  const attempt = await prisma.attempt.findFirst({
    where: { id: attemptId, isDeleted: false },
    include: {
      quiz: { include: { lecture: { include: { assignment: { select: { doctorId: true } } } } } },
      ...STUDENT_INCLUDE,
      answers: true,
    },
  });

  if (!attempt) {
    throw ApiError.notFound("Attempt not found");
  }

  let manager = isAdmin(requester);

  if (!manager && isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownsAttempt = attempt.quiz?.lecture?.assignment?.doctorId === ownDoctorId;

    if (!ownsAttempt) {
      throw ApiError.forbidden("You do not have access to this attempt");
    }

    manager = true;
  }

  const owner = !manager && attempt.student && attempt.student.userId === requester.id;

  if (!manager && !owner) {
    throw ApiError.forbidden("You do not have access to this attempt");
  }

  const quiz = attempt.quiz;
  const student = serialize(attempt.student, STUDENT_MANIFEST);

  if (!attempt.finishedAt) {
    return {
      _id: attempt.id,
      quiz: quiz.id,
      student,
      attemptNumber: attempt.attemptNumber,
      startedAt: attempt.startedAt,
      status: "in-progress",
    };
  }

  if (!manager && !quiz.showResultImmediately) {
    return {
      _id: attempt.id,
      quiz: quiz.id,
      student,
      attemptNumber: attempt.attemptNumber,
      finishedAt: attempt.finishedAt,
      status: "submitted",
    };
  }

  const questions = await prisma.question.findMany({
    where: { id: { in: attempt.answers.map((a) => a.questionId) } },
    include: { answers: true },
  });
  const questionMap = new Map(questions.map((question) => [question.id, question]));

  const revealCorrectAnswers = manager || quiz.showCorrectAnswers;

  return {
    _id: attempt.id,
    quiz: quiz.id,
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
  const orderBy = buildSortQuery(query.sort, "-startedAt", SORTABLE_FIELDS);
  const filter = { isDeleted: false };

  if (isAdmin(requester)) {
    if (query.student !== undefined) {
      filter.studentId = query.student;
    }

    if (query.quiz !== undefined) {
      filter.quizId = query.quiz;
    }
  } else if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownQuizIds = await getOwnQuizIds(ownDoctorId);

    if (query.quiz !== undefined) {
      const requestedIsOwn = ownQuizIds.includes(query.quiz);

      if (!requestedIsOwn) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }

      filter.quizId = query.quiz;
    } else {
      filter.quizId = { in: ownQuizIds };
    }

    // A doctor may narrow the results by student, but only within attempts
    // that already belong to their own quizzes (filter.quizId set above).
    if (query.student !== undefined) {
      filter.studentId = query.student;
    }
  } else {
    const studentProfile = await prisma.student.findFirst({ where: { userId: requester.id, isActive: true, isDeleted: false } });

    if (!studentProfile) {
      return { results: [], meta: buildPaginationMeta(page, limit, 0) };
    }

    filter.studentId = studentProfile.id;

    if (query.quiz !== undefined) {
      filter.quizId = query.quiz;
    }
  }

  if (query.passed !== undefined) {
    filter.passed = query.passed;
  }

  const { results, totalResults } = await paginate(prisma.attempt, {
    where: filter,
    orderBy,
    skip,
    take: limit,
    include: LIST_INCLUDE,
  });

  return { results: serialize(results, ATTEMPT_MANIFEST), meta: buildPaginationMeta(page, limit, totalResults) };
};

module.exports = { startAttempt, submitAttempt, getAttemptResult, listAttempts };
