import { mockResponse } from './api';
import { quizzes, sampleQuestions } from '../mock/quizzes';
import { subjects } from '../mock/subjects';

function normalizeQuestion(question) {
  const correctIndexes =
    question.correctIndexes ??
    (typeof question.correctIndex === 'number' ? [question.correctIndex] : []);

  return {
    ...question,
    type: question.type ?? 'single',
    correctIndexes,
  };
}

function enrichQuiz(quiz) {
  if (!quiz) return null;
  const subject = subjects.find((item) => item.id === quiz.subjectId) ?? null;
  const questionsCount = sampleQuestions.filter((question) => question.quizId === quiz.id).length;

  return {
    ...quiz,
    subject,
    questionsCount: questionsCount || quiz.questionsCount,
    passingScore: quiz.passingScore ?? 0.7,
    instructions: quiz.instructions ?? [],
  };
}

function arraysMatch(first = [], second = []) {
  if (first.length !== second.length) return false;
  const a = [...first].sort();
  const b = [...second].sort();
  return a.every((value, index) => value === b[index]);
}

function getAnswerIndexes(answer) {
  if (Array.isArray(answer)) return answer;
  if (typeof answer === 'number') return [answer];
  return [];
}

export const quizService = {
  async getQuizzes() {
    return mockResponse(quizzes.map(enrichQuiz));
  },

  async getQuizzesBySubject(subjectId) {
    const filtered = quizzes.filter((quiz) => quiz.subjectId === subjectId);
    return mockResponse(filtered.map(enrichQuiz));
  },

  async getQuizById(quizId) {
    const quiz = quizzes.find((item) => item.id === quizId) ?? null;
    return mockResponse(enrichQuiz(quiz));
  },

  async getQuestionsByQuiz(quizId) {
    const filtered = sampleQuestions
      .filter((question) => question.quizId === quizId)
      .map(normalizeQuestion);
    return mockResponse(filtered);
  },

  async submitQuizAttempt(quizId, answersByQuestion = {}, timeSpentSeconds = 0) {
    const quiz = enrichQuiz(quizzes.find((item) => item.id === quizId) ?? null);
    const questions = sampleQuestions
      .filter((question) => question.quizId === quizId)
      .map(normalizeQuestion);

    const results = questions.map((question) => {
      const selectedIndexes = getAnswerIndexes(answersByQuestion[question.id]);
      const isCorrect = arraysMatch(selectedIndexes, question.correctIndexes);

      return {
        questionId: question.id,
        selectedIndexes,
        correctIndexes: question.correctIndexes,
        isCorrect,
      };
    });

    const correctCount = results.filter((item) => item.isCorrect).length;
    const totalQuestions = questions.length;
    const score = totalQuestions ? correctCount / totalQuestions : 0;
    const passed = score >= (quiz?.passingScore ?? 0.7);
    const xpEarned = Math.round(score * 100);

    return mockResponse({
      quizId,
      score,
      percentage: Math.round(score * 100),
      passed,
      correctCount,
      wrongCount: Math.max(totalQuestions - correctCount, 0),
      totalQuestions,
      timeSpentSeconds,
      xpEarned,
      answersByQuestion,
      results,
      submittedAt: new Date().toISOString(),
    });
  },
};

export default quizService;
