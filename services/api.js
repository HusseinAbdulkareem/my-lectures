import axios from 'axios';

export const MOCK_LATENCY_MS = 400;

export const apiClient = axios.create({
  baseURL: 'http://localhost',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function mockResponse(data, delay = MOCK_LATENCY_MS) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), delay);
  });
}

export default apiClient;
