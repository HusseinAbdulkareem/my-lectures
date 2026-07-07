import { mockResponse } from './api';

const CANNED_REPLIES = [
  "That's a great question. Let's break it down step by step.",
  'Based on your recent quiz performance, you may want to revisit this topic.',
  'Here is a simplified explanation to help you understand this concept.',
];

export const aiService = {
  async askTutor(_question) {
    const reply = CANNED_REPLIES[Math.floor(Math.random() * CANNED_REPLIES.length)];
    return mockResponse({ reply });
  },

  async summarizeLecture(_lectureId) {
    return mockResponse({
      summary: 'This lecture covers the key concepts and clinical correlations for the topic.',
    });
  },

  async generatePracticeQuestions(_subjectId, count = 5) {
    const questions = Array.from({ length: count }, (_, index) => ({
      id: `ai-q-${index + 1}`,
      question: `Sample AI-generated question #${index + 1}`,
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctIndex: 0,
    }));
    return mockResponse(questions);
  },
};

export default aiService;
