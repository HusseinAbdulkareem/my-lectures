import apiClient from './api';

export const stageService = {
  async getStages() {
    const { data } = await apiClient.get('/stages');
    return data.data;
  },
};

export default stageService;
