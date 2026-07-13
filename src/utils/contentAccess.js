const isStudent = (requester) => requester && requester.role === "student";

const applyStudentVisibility = (filter, requester, { published = false } = {}) => {
  if (!isStudent(requester)) {
    return filter;
  }

  filter.isActive = true;
  filter.isVisible = true;

  if (published) {
    filter.isPublished = true;
  }

  return filter;
};

module.exports = { isStudent, applyStudentVisibility };
