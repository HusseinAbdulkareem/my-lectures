const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const dashboardValidation = require("./dashboard.validation");
const dashboardController = require("./dashboard.controller");

const router = Router();

// All Dashboard routes require MANAGE_SETTINGS — of the existing permissions,
// this is the one exclusively held by the admin role today (doctor has
// MANAGE_CONTENT + VIEW_CONTENT; student has VIEW_CONTENT only), and no
// dedicated "dashboard" permission exists yet. Using a permission (not
// authorize("admin")) keeps this consistent with every module built after
// Settings and stays correct if roles are ever restructured.
router.use(authenticate, can(PERMISSIONS.MANAGE_SETTINGS));

/**
 * @swagger
 * /dashboard/overview:
 *   get:
 *     summary: >
 *       Full admin dashboard home-page payload in one request: statistics,
 *       draft counts, recent activity, latest records, grouped reports,
 *       application status/feature flags, and null-valued future-analytics
 *       placeholders. Every section is fetched in parallel; nothing is
 *       queried twice.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: recentActivityLimit
 *         schema: { type: integer, default: 10, maximum: 50 }
 *       - in: query
 *         name: latestRecordsLimit
 *         schema: { type: integer, default: 5, maximum: 20 }
 *     responses:
 *       200:
 *         description: Dashboard overview retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden — requires an admin-level permission
 */
router.get("/overview", validate(dashboardValidation.overview), dashboardController.getOverview);

/**
 * @swagger
 * /dashboard/statistics:
 *   get:
 *     summary: Dashboard counts only (students, doctors, stages, subjects, lectures, quizzes, attempts, notifications, subscriptions, uploads, users). Ignores soft-deleted records.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get("/statistics", validate(dashboardValidation.statistics), dashboardController.getStatistics);

/**
 * @swagger
 * /dashboard/recent-activity:
 *   get:
 *     summary: >
 *       Recent activity feed derived from document timestamps across
 *       students, doctors, lectures, quizzes, notifications, uploads, and
 *       subscription plans. Not a true audit log (none exists yet) — action
 *       values (created/updated/published/uploaded) are inferred.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10, maximum: 50 }
 *       - in: query
 *         name: dateFrom
 *         schema: { type: string, format: date-time }
 *       - in: query
 *         name: dateTo
 *         schema: { type: string, format: date-time }
 *     responses:
 *       200:
 *         description: Recent activity retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get(
  "/recent-activity",
  validate(dashboardValidation.recentActivity),
  dashboardController.getRecentActivity
);

/**
 * @swagger
 * /dashboard/reports:
 *   get:
 *     summary: >
 *       Grouped reports: students per stage, subjects per stage, doctors per
 *       subject, lectures per subject (total/published/draft), quizzes per
 *       subject (total/published/draft), and a quiz performance summary
 *       (totalAttempts/averagePercentage/passedAttempts/failedAttempts/passRate).
 *       Ignores soft-deleted records and in-progress (unfinished) attempts.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: stage
 *         schema: { type: string }
 *         description: Restrict the per-stage reports to one Stage ID
 *       - in: query
 *         name: subject
 *         schema: { type: string }
 *         description: Restrict the per-subject reports to one Subject ID
 *       - in: query
 *         name: doctor
 *         schema: { type: string }
 *         description: Restrict the lectures-per-subject report to one Doctor ID
 *       - in: query
 *         name: dateFrom
 *         schema: { type: string, format: date-time }
 *         description: Restrict quiz performance to attempts finished on/after this date
 *       - in: query
 *         name: dateTo
 *         schema: { type: string, format: date-time }
 *         description: Restrict quiz performance to attempts finished on/before this date
 *     responses:
 *       200:
 *         description: Dashboard reports retrieved successfully
 *       400:
 *         description: Invalid ObjectId or date range
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get("/reports", validate(dashboardValidation.reports), dashboardController.getReports);

/**
 * @swagger
 * /dashboard/search:
 *   get:
 *     summary: >
 *       Global admin search across students, doctors, subjects, lectures,
 *       quizzes, notifications, and subscription plans, matching Arabic and
 *       English bilingual fields. User input is regex-escaped; results are
 *       grouped by type with a bounded limit per group.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string, minLength: 2 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 5, maximum: 20 }
 *         description: Maximum results per group
 *       - in: query
 *         name: types
 *         schema: { type: string }
 *         description: Comma-separated subset of students,doctors,subjects,lectures,quizzes,notifications,subscriptions
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [active, inactive, published, draft] }
 *     responses:
 *       200:
 *         description: Search results retrieved successfully, grouped by type
 *       400:
 *         description: Missing/too-short q, or an invalid type in types
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get("/search", validate(dashboardValidation.search), dashboardController.search);

module.exports = router;
