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

// Like applyStudentVisibility, but also restricts anonymous callers (no
// requester at all) — for endpoints that are reachable without a token
// (e.g. GET /stages during mobile pre-registration). Authenticated
// admin/doctor callers are unrestricted.
const applyPublicVisibility = (filter, requester, { published = false } = {}) => {
  if (requester && !isStudent(requester)) {
    return filter;
  }

  filter.isActive = true;
  filter.isVisible = true;

  if (published) {
    filter.isPublished = true;
  }

  return filter;
};

module.exports = { isStudent, applyStudentVisibility, applyPublicVisibility };
