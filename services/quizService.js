import { mockResponse } from './api';
import { quizzes, sampleQuestions } from '../mock/quizzes';

export const quizService = {
  async getQuizzesBySubject(subjectId) {
    const filtered = quizzes.filter((quiz) => quiz.subjectId === subjectId);
    return mockResponse(filtered);
  },

  async getQuizById(quizId) {
    const quiz = quizzes.find((item) => item.id === quizId) ?? null;
    return mockResponse(quiz);
  },

  async getQuestionsByQuiz(quizId) {
    const filtered = sampleQuestions.filter((question) => question.quizId === quizId);
    return mockResponse(filtered);
  },

  async submitQuizAttempt(quizId, answers) {
    const questions = sampleQuestions.filter((question) => question.quizId === quizId);
    const correctCount = questions.reduce(
      (total, question, index) => (answers[index] === question.correctIndex ? total + 1 : total),
      0
    );
    const score = questions.length ? correctCount / questions.length : 0;
    return mockResponse({ quizId, score, correctCount, total: questions.length });
  },
};

export default quizService;
