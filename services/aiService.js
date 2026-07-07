import { mockResponse } from './api';

const PROMPT_CATEGORIES = {
  explanation: ['cardiac', 'cycle', 'anatomy', 'topic', 'simply', 'explain'],
  mcq: ['mcq', 'question', 'quiz'],
  summary: ['summary', 'summarize', 'lecture'],
  flashcards: ['flash', 'cards'],
  clinical: ['clinical', 'case', 'patient'],
  tips: ['tips', 'study', 'plan'],
};

const SUGGESTED_PROMPTS = [
  { id: 'prompt-cardiac-cycle', key: 'cardiacCycle', category: 'explanation', icon: 'pulse-outline' },
  { id: 'prompt-explain-lecture', key: 'explainLecture', category: 'summary', icon: 'play-circle-outline' },
  { id: 'prompt-generate-mcqs', key: 'generateMcqs', category: 'mcq', icon: 'help-circle-outline' },
  { id: 'prompt-summarize-anatomy', key: 'summarizeAnatomy', category: 'summary', icon: 'body-outline' },
  { id: 'prompt-flash-cards', key: 'createFlashCards', category: 'flashcards', icon: 'albums-outline' },
  { id: 'prompt-simple-topic', key: 'explainSimply', category: 'explanation', icon: 'sparkles-outline' },
];

const QUICK_ACTIONS = [
  { id: 'quick-clinical', key: 'clinicalQuestion', category: 'clinical', icon: 'medkit-outline' },
  { id: 'quick-study-tips', key: 'studyTips', category: 'tips', icon: 'calendar-outline' },
  { id: 'quick-mcq', key: 'mcqPractice', category: 'mcq', icon: 'checkbox-outline' },
  { id: 'quick-summary', key: 'lectureSummary', category: 'summary', icon: 'document-text-outline' },
];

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

function getConversationTitleKey(category) {
  if (category === 'mcq') return 'mcqPractice';
  if (category === 'summary') return 'lectureSummary';
  if (category === 'flashcards') return 'flashCards';
  if (category === 'clinical') return 'clinicalQuestion';
  if (category === 'tips') return 'studyTips';
  return 'cardiacCycle';
}

export const aiService = {
  async getSuggestedPrompts() {
    return mockResponse(SUGGESTED_PROMPTS);
  },

  async getQuickActions() {
    return mockResponse(QUICK_ACTIONS);
  },

  async getMockConversations() {
    return mockResponse(MOCK_CONVERSATIONS);
  },

  async createConversationFromPrompt(prompt) {
    const createdAt = new Date().toISOString();
    const responseKey = getResponseKey(prompt.label, prompt.category);

    return mockResponse({
      id: `ai-conv-${Date.now()}`,
      titleKey: getConversationTitleKey(prompt.category),
      title: prompt.label,
      category: prompt.category ?? 'explanation',
      pinned: false,
      createdAt,
      updatedAt: createdAt,
      messages: [
        {
          id: `ai-msg-user-${Date.now()}`,
          role: 'user',
          text: prompt.label,
          createdAt,
        },
        {
          id: `ai-msg-assistant-${Date.now()}`,
          role: 'assistant',
          textKey: responseKey,
          createdAt: new Date(Date.now() + 1000).toISOString(),
        },
      ],
    });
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
