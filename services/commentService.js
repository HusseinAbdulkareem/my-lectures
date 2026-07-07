import { mockResponse } from './api';
import { comments } from '../mock/comments';

export const commentService = {
  async getCommentsByLecture(lectureId) {
    const filtered = comments.filter((comment) => comment.lectureId === lectureId);
    return mockResponse(filtered);
  },
};

export default commentService;
