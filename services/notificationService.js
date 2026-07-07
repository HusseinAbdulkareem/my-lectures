import { mockResponse } from './api';
import { notifications } from '../mock/notifications';

export const notificationService = {
  async getNotifications() {
    return mockResponse([...notifications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  },

  async markAsRead(notificationId) {
    return mockResponse({ notificationId, read: true });
  },

  async markAllAsRead(notificationIds = []) {
    return mockResponse({ notificationIds, read: true });
  },

  async deleteNotification(notificationId) {
    return mockResponse({ notificationId, deleted: true });
  },
};

export default notificationService;
