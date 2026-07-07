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

export default users;
