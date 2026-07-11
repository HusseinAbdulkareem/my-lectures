export const PERMISSIONS = {
  MANAGE_USERS: "manage_users",
  MANAGE_ROLES: "manage_roles",
  MANAGE_SETTINGS: "manage_settings",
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
    "doctors",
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
    "users",
  ],
  [DASHBOARD_ROLES.DOCTOR]: [
    "dashboard",
    "lectures",
    "uploads",
    "quizzes",
    "questions",
    "attempts",
    "notifications",
  ],
};

export const canAccessDashboard = (user) => {
  const role = user?.role;
  return Boolean(
    DASHBOARD_MODULES[role?.name] &&
    role.permissions?.includes(PERMISSIONS.VIEW_CONTENT),
  );
};

export const canAccessModule = (user, module) =>
  canAccessDashboard(user) && DASHBOARD_MODULES[user.role.name].includes(module);

export const shouldShowRoute = (user, route) =>
  canAccessModule(user, route.module) &&
  (!route.sidebarRoles || route.sidebarRoles.includes(user.role.name));
