import { mockResponse } from './api';
import { currentUser } from '../mock/users';

export const authService = {
  async login(email, _password) {
    return mockResponse({ user: { ...currentUser, email }, token: 'mock-token' });
  },

  async register({ name, email }) {
    return mockResponse({
      user: { ...currentUser, name, email },
      token: 'mock-token',
    });
  },

  async getProfile() {
    return mockResponse(currentUser);
  },

  async logout() {
    return mockResponse({ success: true });
  },
};

export default authService;
