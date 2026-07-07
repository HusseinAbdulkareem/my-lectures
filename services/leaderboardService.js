import { mockResponse } from './api';
import { leaderboard } from '../mock/leaderboard';

export const leaderboardService = {
  async getLeaderboard({ universityId } = {}) {
    const filtered = universityId
      ? leaderboard.filter((entry) => entry.universityId === universityId)
      : leaderboard;
    return mockResponse(filtered);
  },
};

export default leaderboardService;
