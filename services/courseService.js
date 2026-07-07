import { mockResponse } from './api';
import { universities } from '../mock/universities';
import { subjects } from '../mock/subjects';
import { lectures } from '../mock/lectures';

export const courseService = {
  async getUniversities() {
    return mockResponse(universities);
  },

  async getSubjects({ universityId, year } = {}) {
    const filtered = subjects.filter(
      (subject) =>
        (!universityId || subject.universityId === universityId) &&
        (!year || subject.year === year)
    );
    return mockResponse(filtered);
  },

  async getSubjectById(subjectId) {
    const subject = subjects.find((item) => item.id === subjectId) ?? null;
    return mockResponse(subject);
  },

  async getLecturesBySubject(subjectId) {
    const filtered = lectures
      .filter((lecture) => lecture.subjectId === subjectId)
      .sort((a, b) => a.order - b.order);
    return mockResponse(filtered);
  },

  async getLectureById(lectureId) {
    const lecture = lectures.find((item) => item.id === lectureId) ?? null;
    return mockResponse(lecture);
  },
};

export default courseService;
