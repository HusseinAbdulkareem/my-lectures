import { mockResponse } from './api';
import { currentUser } from '../mock/users';
import { universities } from '../mock/universities';

const SUBSCRIPTION_BENEFITS = [
  'allLectures',
  'unlimitedQuizzes',
  'aiAssistant',
];

const PROFILE_STATS = {
  studyHours: 86,
  averageQuizScore: 82,
  bestQuizScore: 96,
  subjectsCompleted: 2,
  lecturesWatched: 34,
};

export const authService = {
  async getProfile() {
    return mockResponse(currentUser);
  },

  async updateProfile(profile) {
    return mockResponse({ ...currentUser, ...profile });
  },

  async getProfileDashboard() {
    const university = universities.find((item) => item.id === currentUser.universityId);
    return mockResponse({
      user: { ...currentUser, universityName: university?.name },
      subscription: currentUser.subscription,
      stats: PROFILE_STATS,
    });
  },

  async getSubscriptionDetails() {
    return mockResponse({
      ...currentUser.subscription,
      benefits: SUBSCRIPTION_BENEFITS,
    });
  },

  async activateSubscriptionCode(_code) {
    return mockResponse({
      success: true,
      subscription: {
        ...currentUser.subscription,
        active: true,
        planKey: 'premiumAnnual',
      },
    });
  },
};

export default authService;
