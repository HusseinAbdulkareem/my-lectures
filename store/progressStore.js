import { create } from 'zustand';

const RECENT_SUBJECTS_LIMIT = 5;

export const useProgressStore = create((set, get) => ({
  completedLectureIds: [],
  completedQuizIds: [],
  quizScores: {},
  quizAttempts: {},
  xp: 0,
  recentSubjectIds: ['subj-anatomy', 'subj-biochemistry'],
  notesByLecture: {},
  bookmarksByLecture: {},
  myCommentsByLecture: {},
  notifications: [],
  notificationsHydrated: false,
  readNotificationIds: [],
  deletedNotificationIds: [],
  aiConversations: [],
  aiConversationsHydrated: false,
  aiCopiedMessageId: null,

  markLectureCompleted: (lectureId) =>
    set((state) => ({
      completedLectureIds: state.completedLectureIds.includes(lectureId)
        ? state.completedLectureIds
        : [...state.completedLectureIds, lectureId],
    })),

  isLectureCompleted: (lectureId) => get().completedLectureIds.includes(lectureId),

  setQuizScore: (quizId, score) =>
    set((state) => ({
      quizScores: { ...state.quizScores, [quizId]: score },
    })),

  getQuizScore: (quizId) => get().quizScores[quizId] ?? null,

  saveQuizAttempt: (attempt) => {
    const attemptId = attempt.id ?? `attempt-${attempt.quizId}-${Date.now()}`;
    const savedAttempt = { ...attempt, id: attemptId };

    set((state) => {
      const previousScore = state.quizScores[attempt.quizId] ?? 0;
      const quizAttempts = {
        ...state.quizAttempts,
        [attempt.quizId]: [savedAttempt, ...(state.quizAttempts[attempt.quizId] ?? [])],
      };

      return {
        quizAttempts,
        quizScores: {
          ...state.quizScores,
          [attempt.quizId]: Math.max(previousScore, attempt.score ?? 0),
        },
        completedQuizIds: state.completedQuizIds.includes(attempt.quizId)
          ? state.completedQuizIds
          : [...state.completedQuizIds, attempt.quizId],
        xp: state.xp + (attempt.xpEarned ?? 0),
      };
    });

    return savedAttempt;
  },

  getQuizAttempts: (quizId) => get().quizAttempts[quizId] ?? [],

  getLatestQuizAttempt: (quizId) => get().quizAttempts[quizId]?.[0] ?? null,

  getQuizAttemptById: (attemptId) =>
    Object.values(get().quizAttempts)
      .flat()
      .find((attempt) => attempt.id === attemptId) ?? null,

  markSubjectOpened: (subjectId) =>
    set((state) => ({
      recentSubjectIds: [
        subjectId,
        ...state.recentSubjectIds.filter((id) => id !== subjectId),
      ].slice(0, RECENT_SUBJECTS_LIMIT),
    })),

  addNote: (lectureId, text) =>
    set((state) => ({
      notesByLecture: {
        ...state.notesByLecture,
        [lectureId]: [
          { id: `note-${Date.now()}`, text, createdAt: new Date().toISOString() },
          ...(state.notesByLecture[lectureId] ?? []),
        ],
      },
    })),

  getNotesForLecture: (lectureId) => get().notesByLecture[lectureId] ?? [],

  addBookmark: (lectureId, label) =>
    set((state) => ({
      bookmarksByLecture: {
        ...state.bookmarksByLecture,
        [lectureId]: [
          ...(state.bookmarksByLecture[lectureId] ?? []),
          { id: `bookmark-${Date.now()}`, label, createdAt: new Date().toISOString() },
        ],
      },
    })),

  getBookmarksForLecture: (lectureId) => get().bookmarksByLecture[lectureId] ?? [],

  addComment: (lectureId, text) =>
    set((state) => ({
      myCommentsByLecture: {
        ...state.myCommentsByLecture,
        [lectureId]: [
          ...(state.myCommentsByLecture[lectureId] ?? []),
          { id: `mycomment-${Date.now()}`, text, createdAt: new Date().toISOString(), likes: 0 },
        ],
      },
    })),

  getMyCommentsForLecture: (lectureId) => get().myCommentsByLecture[lectureId] ?? [],

  initializeNotifications: (notifications) =>
    set((state) => ({
      notifications: state.notificationsHydrated || state.notifications.length > 0 ? state.notifications : notifications,
      notificationsHydrated: true,
    })),

  getVisibleNotifications: () =>
    get().notifications
      .filter((notification) => !get().deletedNotificationIds.includes(notification.id))
      .map((notification) => ({
        ...notification,
        read: notification.read || get().readNotificationIds.includes(notification.id),
      })),

  getUnreadNotificationCount: () =>
    get()
      .getVisibleNotifications()
      .filter((notification) => !notification.read).length,

  markNotificationRead: (notificationId) =>
    set((state) => ({
      readNotificationIds: state.readNotificationIds.includes(notificationId)
        ? state.readNotificationIds
        : [...state.readNotificationIds, notificationId],
      notifications: state.notifications.map((notification) =>
        notification.id === notificationId ? { ...notification, read: true } : notification
      ),
    })),

  markAllNotificationsRead: () =>
    set((state) => {
      const visibleIds = state.notifications
        .filter((notification) => !state.deletedNotificationIds.includes(notification.id))
        .map((notification) => notification.id);

      return {
        readNotificationIds: Array.from(new Set([...state.readNotificationIds, ...visibleIds])),
        notifications: state.notifications.map((notification) => ({ ...notification, read: true })),
      };
    }),

  deleteNotification: (notificationId) =>
    set((state) => ({
      deletedNotificationIds: state.deletedNotificationIds.includes(notificationId)
        ? state.deletedNotificationIds
        : [...state.deletedNotificationIds, notificationId],
    })),

  initializeAiConversations: (conversations) =>
    set((state) => ({
      aiConversations: state.aiConversationsHydrated || state.aiConversations.length > 0 ? state.aiConversations : conversations,
      aiConversationsHydrated: true,
    })),

  saveAiConversation: (conversation) =>
    set((state) => {
      const exists = state.aiConversations.some((item) => item.id === conversation.id);
      const nextConversation = {
        ...conversation,
        updatedAt: conversation.updatedAt ?? new Date().toISOString(),
      };

      return {
        aiConversations: exists
          ? state.aiConversations.map((item) => (item.id === conversation.id ? nextConversation : item))
          : [nextConversation, ...state.aiConversations],
      };
    }),

  appendAiMessage: (conversationId, message) =>
    set((state) => ({
      aiConversations: state.aiConversations.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              messages: [...conversation.messages, message],
              updatedAt: message.createdAt ?? new Date().toISOString(),
            }
          : conversation
      ),
    })),

  replaceAiMessage: (conversationId, messageId, message) =>
    set((state) => ({
      aiConversations: state.aiConversations.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              messages: conversation.messages.map((item) => (item.id === messageId ? message : item)),
              updatedAt: message.createdAt ?? new Date().toISOString(),
            }
          : conversation
      ),
    })),

  toggleAiConversationPin: (conversationId) =>
    set((state) => ({
      aiConversations: state.aiConversations.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, pinned: !conversation.pinned, updatedAt: new Date().toISOString() }
          : conversation
      ),
    })),

  deleteAiConversation: (conversationId) =>
    set((state) => ({
      aiConversations: state.aiConversations.filter((conversation) => conversation.id !== conversationId),
    })),

  markAiMessageCopied: (messageId) => set({ aiCopiedMessageId: messageId }),

  getAiConversationById: (conversationId) =>
    get().aiConversations.find((conversation) => conversation.id === conversationId) ?? null,
}));

export default useProgressStore;
