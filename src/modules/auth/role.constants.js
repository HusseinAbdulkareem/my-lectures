const PERMISSIONS = {
  MANAGE_USERS: "manage_users",
  MANAGE_ROLES: "manage_roles",
  MANAGE_SETTINGS: "manage_settings",
  MANAGE_CONTENT: "manage_content",
  VIEW_CONTENT: "view_content",
};

const DEFAULT_ROLES = [
  {
    name: "admin",
    permissions: Object.values(PERMISSIONS),
  },
  {
    name: "doctor",
    permissions: [PERMISSIONS.MANAGE_CONTENT, PERMISSIONS.VIEW_CONTENT],
  },
  {
    name: "student",
    permissions: [PERMISSIONS.VIEW_CONTENT],
  },
];

module.exports = { PERMISSIONS, DEFAULT_ROLES };
