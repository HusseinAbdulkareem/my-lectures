export const notifications = [
  {
    id: 'notif-1',
    title: 'New lecture uploaded',
    message: 'Thorax and Mediastinum is now available in Anatomy.',
    type: 'lecture',
    read: false,
    createdAt: '2026-07-06T09:30:00Z',
  },
  {
    id: 'notif-2',
    title: 'Quiz reminder',
    message: 'You have not attempted the Cell Injury Quiz yet.',
    type: 'quiz',
    read: false,
    createdAt: '2026-07-05T17:00:00Z',
  },
  {
    id: 'notif-3',
    title: 'Leaderboard update',
    message: 'You moved up to rank 2 this week. Keep it up!',
    type: 'achievement',
    read: true,
    createdAt: '2026-07-04T12:15:00Z',
  },
  {
    id: 'notif-4',
    title: 'Holiday announcement',
    message: 'The college will be closed on Sunday for the national holiday.',
    type: 'announcement',
    read: true,
    createdAt: '2026-07-03T08:00:00Z',
  },
];

export default notifications;
