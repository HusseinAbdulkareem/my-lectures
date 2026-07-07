export const users = [
  {
    id: 'user-1',
    name: 'Ali Hussein',
    email: 'ali.hussein@kmc.edu.iq',
    phone: '+9647701234567',
    avatar: null,
    universityId: 'univ-kirkuk-com',
    year: 3,
    points: 1280,
    streakDays: 12,
    subscription: {
      active: true,
      planKey: 'premiumAnnual',
      activatedAt: '2026-01-15T09:00:00Z',
      expiresAt: '2026-12-31T23:59:59Z',
      remainingDays: 177,
    },
  },
  {
    id: 'user-2',
    name: 'Zainab Karim',
    email: 'zainab.karim@kmc.edu.iq',
    avatar: null,
    universityId: 'univ-kirkuk-com',
    year: 3,
    points: 1540,
    streakDays: 20,
  },
  {
    id: 'user-3',
    name: 'Omar Saleh',
    email: 'omar.saleh@kmc.edu.iq',
    avatar: null,
    universityId: 'univ-kirkuk-com',
    year: 2,
    points: 860,
    streakDays: 4,
  },
];

export const currentUser = users[0];

export const profileAchievements = [
  {
    id: 'ach-first-lecture',
    titleKey: 'firstLecture',
    category: 'completed',
    icon: 'play-circle-outline',
    unlocked: true,
    progress: 1,
    unlockedAt: '2026-02-12T10:00:00Z',
  },
  {
    id: 'ach-first-quiz',
    titleKey: 'firstQuiz',
    category: 'completed',
    icon: 'help-circle-outline',
    unlocked: true,
    progress: 1,
    unlockedAt: '2026-03-05T12:00:00Z',
  },
  {
    id: 'ach-streak-7',
    titleKey: 'sevenDayStreak',
    category: 'completed',
    icon: 'flame-outline',
    unlocked: true,
    progress: 1,
    unlockedAt: '2026-04-20T08:30:00Z',
  },
  {
    id: 'ach-top-student',
    titleKey: 'topStudent',
    category: 'completed',
    icon: 'trophy-outline',
    unlocked: true,
    progress: 1,
    unlockedAt: '2026-06-18T18:00:00Z',
  },
  {
    id: 'ach-anatomy-master',
    titleKey: 'anatomyMaster',
    category: 'locked',
    icon: 'body-outline',
    unlocked: false,
    progress: 0.72,
  },
  {
    id: 'ach-quiz-master',
    titleKey: 'quizMaster',
    category: 'locked',
    icon: 'ribbon-outline',
    unlocked: false,
    progress: 0.45,
  },
];

export const profileCertificates = [
  {
    id: 'cert-anatomy-foundations',
    titleKey: 'anatomyFoundations',
    subjectId: 'subj-anatomy',
    subjectKey: 'anatomy',
    completedAt: '2026-05-22T09:00:00Z',
    earned: true,
  },
  {
    id: 'cert-biochemistry-basics',
    titleKey: 'biochemistryBasics',
    subjectId: 'subj-biochemistry',
    subjectKey: 'biochemistry',
    completedAt: '2026-06-14T09:00:00Z',
    earned: true,
  },
  {
    id: 'cert-physiology-core',
    titleKey: 'physiologyCore',
    subjectId: 'subj-physiology',
    subjectKey: 'physiology',
    completedAt: null,
    earned: false,
    progress: 0.64,
  },
];

export default users;
