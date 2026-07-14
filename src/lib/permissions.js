export const PERMISSIONS = {
  MANAGE_CONTENT: "manage_content",
  VIEW_CONTENT: "view_content",
};

export const DASHBOARD_ROLES = {
  ADMIN: "admin",
  DOCTOR: "doctor",
};

const DASHBOARD_MODULES = {
  [DASHBOARD_ROLES.ADMIN]: [
    "dashboard",
    "students",
    "administrative-accounts",
    "stages",
    "subjects",
    "lectures",
    "uploads",
    "quizzes",
    "questions",
    "attempts",
    "notifications",
    "subscriptions",
    "settings",
    "profile",
  ],
  [DASHBOARD_ROLES.DOCTOR]: [
    "dashboard",
    "my-students",
    "lectures",
    "uploads",
    "quizzes",
    "questions",
    "attempts",
    "profile",
  ],
};

export const canAccessDashboard = (user) => {
  const role = user?.role;
  return Boolean(
    DASHBOARD_MODULES[role?.name] &&
    role.permissions?.includes(PERMISSIONS.VIEW_CONTENT),
  );
};
