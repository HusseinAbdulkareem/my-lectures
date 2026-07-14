// Only the two permissions actually checked anywhere (can(MANAGE_CONTENT) /
// can(VIEW_CONTENT)) are defined. Admin-only surfaces (roles, settings,
// administrative accounts, stages, subjects, notifications, subscriptions)
// are gated by role via authorize("admin") instead — see each module's
// routes file.
const PERMISSIONS = {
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
