const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { getPaginationParams, buildPaginationMeta } = require("../../utils/pagination");
const { buildSortQuery } = require("../../utils/sort");
const { buildSearchQuery } = require("../../utils/search");
const { paginate } = require("../../utils/queryBuilder");
const { isDoctor, getOwnDoctorId, getOwnQuizIds } = require("../../utils/doctorScope");
const { isStudent, applyStudentVisibility } = require("../../utils/contentAccess");
const studentScope = require("../../utils/studentScope");
const { toBilingualColumns } = require("../../utils/bilingual");
const { serialize } = require("../../utils/serialize");
const { QUESTION_MANIFEST } = require("../../utils/serializeManifests");
const { SEARCHABLE_FIELDS } = require("./question.constants");

// Answer rows are selected explicitly (not a bare `include: true`) so the
// real relational `questionId` FK column — which has no equivalent in the
// old embedded-subdocument shape — never leaks into the response; the
// public answer shape must stay exactly { _id, text: {ar,en}, isCorrect, order }.
const QUESTION_INCLUDE = {
  answers: {
    orderBy: [{ order: "asc" }],
    select: { id: true, textAr: true, textEn: true, isCorrect: true, order: true },
  },
};
const SORTABLE_FIELDS = [
  "id", "quizId", "textAr", "textEn", "explanationAr", "explanationEn", "marks", "order",
  "isActive", "isVisible", "isDeleted", "createdBy", "updatedBy", "createdAt", "updatedAt",
];

const buildFilter = (query) => {
  const filter = { isDeleted: false };

  if (query.quiz !== undefined) {
    filter.quizId = query.quiz;
  }

  Object.assign(filter, buildSearchQuery(query.search, SEARCHABLE_FIELDS));

  return filter;
};

const shuffle = (array) => {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

// Never let a student-facing response include which answer is correct.
const sanitizeForStudent = (question, randomizeAnswers) => {
  let answers = question.answers.map((answer) => ({ id: answer.id, textAr: answer.textAr, textEn: answer.textEn, order: answer.order }));

  if (randomizeAnswers) {
    answers = shuffle(answers);
  }

  return { ...question, answers };
};

const recalculateQuizTotalMarks = async (quizId) => {
  const result = await prisma.question.aggregate({
    where: { quizId, isDeleted: false },
    _sum: { marks: true },
  });

  await prisma.quiz.update({ where: { id: quizId }, data: { totalMarks: result._sum.marks ?? 0 } });
};

// A question's owner is derived by traversing question.quiz -> quiz.lecture
// -> lecture.assignment -> doctor. Returns null when no owner can be derived (quiz missing
// or quiz has no lecture) — callers must treat null as "not owned".
const getQuizOwnerDoctorId = async (quizId) => {
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, isDeleted: false },
    include: { lecture: { include: { assignment: { select: { doctorId: true } } } } },
  });
  return quiz?.lecture?.assignment?.doctorId || null;
};

const listQuestions = async (query, requester, { includeAnswerKey }) => {
  const { page, limit, skip } = getPaginationParams(query);
  const orderBy = buildSortQuery(query.sort, "order", SORTABLE_FIELDS);
  const filter = buildFilter(query);

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownQuizIds = await getOwnQuizIds(ownDoctorId);

    if (filter.quizId !== undefined) {
      const requestedIsOwn = ownQuizIds.includes(filter.quizId);

      if (!requestedIsOwn) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }
    } else {
      filter.quizId = { in: ownQuizIds };
    }
  } else if (isStudent(requester)) {
    const ownQuizIds = await studentScope.getOwnQuizIds(requester);
    const visibleQuizzes = await prisma.quiz.findMany({
      where: { id: { in: ownQuizIds }, isDeleted: false, isActive: true, isVisible: true, isPublished: true },
      select: { id: true },
    });
    const visibleQuizIds = visibleQuizzes.map((quiz) => quiz.id);

    if (filter.quizId !== undefined) {
      const requestedIsVisible = visibleQuizIds.includes(filter.quizId);

      if (!requestedIsVisible) {
        return { results: [], meta: buildPaginationMeta(page, limit, 0) };
      }
    } else {
      filter.quizId = { in: visibleQuizIds };
    }

    applyStudentVisibility(filter, requester);
  }

  const { results, totalResults } = await paginate(prisma.question, {
    where: filter,
    orderBy,
    skip,
    take: limit,
    include: QUESTION_INCLUDE,
  });

  let data = results;

  if (!includeAnswerKey) {
    let randomizeAnswers = false;

    if (query.quiz) {
      const quiz = await prisma.quiz.findUnique({
        where: { id: query.quiz },
        select: { randomizeQuestions: true, randomizeAnswers: true },
      });
      randomizeAnswers = Boolean(quiz && quiz.randomizeAnswers);

      if (quiz && quiz.randomizeQuestions) {
        data = shuffle(data);
      }
    }

    data = data.map((question) => sanitizeForStudent(question, randomizeAnswers));
  }

  return { results: serialize(data, QUESTION_MANIFEST), meta: buildPaginationMeta(page, limit, totalResults) };
};

const getQuestionById = async (id, requester, { includeAnswerKey }) => {
  const filter = applyStudentVisibility({ id, isDeleted: false }, requester);
  const question = await prisma.question.findFirst({ where: filter, include: QUESTION_INCLUDE });

  if (!question) {
    throw ApiError.notFound("Question not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownerDoctorId = await getQuizOwnerDoctorId(question.quizId);

    if (!ownerDoctorId || ownerDoctorId !== ownDoctorId) {
      throw ApiError.forbidden("You do not have access to this question");
    }
  } else if (isStudent(requester)) {
    const ownQuizIds = await studentScope.getOwnQuizIds(requester);
    const inOwnStage = ownQuizIds.includes(question.quizId);

    const visibleQuiz =
      inOwnStage &&
      (await prisma.quiz.count({
        where: { id: question.quizId, isDeleted: false, isActive: true, isVisible: true, isPublished: true },
      })) > 0;

    if (!visibleQuiz) {
      throw ApiError.notFound("Question not found");
    }
  }

  return serialize(includeAnswerKey ? question : sanitizeForStudent(question, false), QUESTION_MANIFEST);
};

const createQuestion = async (data, requester) => {
  const quiz = await prisma.quiz.findFirst({
    where: { id: data.quiz, isDeleted: false },
    include: { lecture: { include: { assignment: { select: { doctorId: true } } } } },
  });

  if (!quiz) {
    throw ApiError.badRequest("Quiz not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownsQuiz = quiz.lecture?.assignment?.doctorId && quiz.lecture.assignment.doctorId === ownDoctorId;

    if (!ownsQuiz) {
      throw ApiError.forbidden("You do not have access to this quiz");
    }
  }

  const { quiz: quizId, text, explanation, answers, ...rest } = data;

  const question = await prisma.$transaction(async (tx) => {
    const created = await tx.question.create({
      data: {
        ...rest,
        quizId,
        ...toBilingualColumns("text", text),
        ...(explanation !== undefined ? toBilingualColumns("explanation", explanation) : {}),
        createdBy: requester.id,
        updatedBy: requester.id,
        answers: {
          create: answers.map((answer, index) => ({
            ...toBilingualColumns("text", answer.text),
            isCorrect: answer.isCorrect ?? false,
            order: answer.order ?? index,
          })),
        },
      },
      include: QUESTION_INCLUDE,
    });

    return created;
  });

  await recalculateQuizTotalMarks(question.quizId);

  return serialize(question, QUESTION_MANIFEST);
};

const updateQuestion = async (id, data, requester) => {
  const existing = await prisma.question.findFirst({ where: { id, isDeleted: false } });

  if (!existing) {
    throw ApiError.notFound("Question not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownerDoctorId = await getQuizOwnerDoctorId(existing.quizId);

    if (!ownerDoctorId || ownerDoctorId !== ownDoctorId) {
      throw ApiError.forbidden("You do not have access to this question");
    }
  }

  const { text, explanation, answers, ...rest } = data;

  try {
    const question = await prisma.$transaction(async (tx) => {
      // The whole answers array is replaced atomically — matching the
      // pre-migration embedded-array replace semantics (whole-document
      // save, not a partial patch) — never a partial
      // delete-then-crash-before-recreate.
      if (answers !== undefined) {
        await tx.answer.deleteMany({ where: { questionId: id } });
      }

      return tx.question.update({
        where: { id, isDeleted: false },
        data: {
          ...rest,
          ...(text !== undefined ? toBilingualColumns("text", text) : {}),
          ...(explanation !== undefined ? toBilingualColumns("explanation", explanation) : {}),
          updatedBy: requester.id,
          ...(answers !== undefined
            ? {
                answers: {
                  create: answers.map((answer, index) => ({
                    ...toBilingualColumns("text", answer.text),
                    isCorrect: answer.isCorrect ?? false,
                    order: answer.order ?? index,
                  })),
                },
              }
            : {}),
        },
        include: QUESTION_INCLUDE,
      });
    });

    await recalculateQuizTotalMarks(question.quizId);

    return serialize(question, QUESTION_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Question not found");
    }
    throw error;
  }
};

const deleteQuestion = async (id, requester) => {
  const existing = await prisma.question.findFirst({ where: { id, isDeleted: false } });

  if (!existing) {
    throw ApiError.notFound("Question not found");
  }

  if (isDoctor(requester)) {
    const ownDoctorId = await getOwnDoctorId(requester);
    const ownerDoctorId = await getQuizOwnerDoctorId(existing.quizId);

    if (!ownerDoctorId || ownerDoctorId !== ownDoctorId) {
      throw ApiError.forbidden("You do not have access to this question");
    }
  }

  try {
    const question = await prisma.question.update({
      where: { id, isDeleted: false },
      data: { isDeleted: true, deletedAt: new Date(), updatedBy: requester.id },
      include: QUESTION_INCLUDE,
    });

    await recalculateQuizTotalMarks(question.quizId);

    return serialize(question, QUESTION_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound("Question not found");
    }
    throw error;
  }
};

module.exports = { listQuestions, getQuestionById, createQuestion, updateQuestion, deleteQuestion };
