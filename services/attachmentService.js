import { mockResponse } from './api';
import { attachments } from '../mock/attachments';

export const attachmentService = {
  async getAttachmentsBySubject(subjectId) {
    const filtered = attachments.filter((item) => item.subjectId === subjectId);
    return mockResponse(filtered);
  },
};

export default attachmentService;
