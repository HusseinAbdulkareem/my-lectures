import { mockResponse } from './api';

const PROMPT_CATEGORIES = {
  explanation: ['cardiac', 'cycle', 'anatomy', 'topic', 'simply', 'explain'],
  mcq: ['mcq', 'question', 'quiz'],
  summary: ['summary', 'summarize', 'lecture'],
  flashcards: ['flash', 'cards'],
  clinical: ['clinical', 'case', 'patient'],
  tips: ['tips', 'study', 'plan'],
};

const MOCK_CONVERSATIONS = [
  {
    id: 'ai-conv-cardiac-cycle',
    titleKey: 'cardiacCycle',
    category: 'explanation',
    pinned: true,
    createdAt: '2026-07-05T08:45:00Z',
    updatedAt: '2026-07-05T08:52:00Z',
    messages: [
      {
        id: 'msg-cardiac-user',
        role: 'user',
        textKey: 'cardiacCycleUser',
        createdAt: '2026-07-05T08:45:00Z',
      },
      {
        id: 'msg-cardiac-ai',
        role: 'assistant',
        textKey: 'cardiacCycleAi',
        createdAt: '2026-07-05T08:46:00Z',
      },
    ],
  },
  {
    id: 'ai-conv-flashcards',
    titleKey: 'flashCards',
    category: 'flashcards',
    pinned: false,
    createdAt: '2026-07-04T13:10:00Z',
    updatedAt: '2026-07-04T13:18:00Z',
    messages: [
      {
        id: 'msg-flash-user',
        role: 'user',
        textKey: 'flashCardsUser',
        createdAt: '2026-07-04T13:10:00Z',
      },
      {
        id: 'msg-flash-ai',
        role: 'assistant',
        textKey: 'flashCardsAi',
        createdAt: '2026-07-04T13:11:00Z',
      },
    ],
  },
  {
    id: 'ai-conv-study-tips',
    titleKey: 'studyTips',
    category: 'tips',
    pinned: false,
    createdAt: '2026-07-03T16:20:00Z',
    updatedAt: '2026-07-03T16:25:00Z',
    messages: [
      {
        id: 'msg-tips-user',
        role: 'user',
        textKey: 'studyTipsUser',
        createdAt: '2026-07-03T16:20:00Z',
      },
      {
        id: 'msg-tips-ai',
        role: 'assistant',
        textKey: 'studyTipsAi',
        createdAt: '2026-07-03T16:21:00Z',
      },
    ],
  },
];

function getResponseKey(question = '', fallbackCategory) {
  const normalized = question.toLowerCase();
  const category =
    fallbackCategory ??
    Object.entries(PROMPT_CATEGORIES).find(([, keywords]) =>
      keywords.some((keyword) => normalized.includes(keyword))
    )?.[0] ??
    'explanation';

  return `aiAssistant.mockResponses.${category}`;
}

export const aiService = {
  async getMockConversations() {
    return mockResponse(MOCK_CONVERSATIONS);
  },

  async askTutor(_question) {
    return mockResponse({
      id: `ai-msg-assistant-${Date.now()}`,
      role: 'assistant',
      textKey: getResponseKey(_question),
      createdAt: new Date().toISOString(),
    });
  },

  async regenerateResponse(message) {
    return mockResponse({
      ...message,
      id: `ai-msg-regenerated-${Date.now()}`,
      createdAt: new Date().toISOString(),
    });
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
