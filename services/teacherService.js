import { mockResponse } from './api';
import { teachers } from '../mock/teachers';

export const teacherService = {
  async getTeacherById(teacherId) {
    const teacher = teachers.find((item) => item.id === teacherId) ?? null;
    return mockResponse(teacher);
  },
};

export default teacherService;
