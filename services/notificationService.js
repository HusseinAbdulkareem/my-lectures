import { mockResponse } from './api';
import { notifications } from '../mock/notifications';

export const notificationService = {
  async getNotifications() {
    return mockResponse(notifications);
  },
};

export default notificationService;
