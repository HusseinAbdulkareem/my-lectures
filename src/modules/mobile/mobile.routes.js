const { Router } = require("express");

const mobileController = require("./mobile.controller");

const router = Router();

/**
 * @swagger
 * /mobile/config:
 *   get:
 *     summary: >
 *       Single aggregated startup call for the mobile app: feature flags,
 *       app version / force-update info, maintenance mode, and the raw
 *       settings map. Public — called before login, so the app can decide
 *       whether to show maintenance/force-update screens before anything else.
 *     tags: [Mobile]
 *     responses:
 *       200:
 *         description: Mobile configuration retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 statusCode: { type: integer }
 *                 message: { type: string }
 *                 data:
 *                   type: object
 *                   properties:
 *                     version:
 *                       type: object
 *                       properties:
 *                         latest: { type: string }
 *                         minimum: { type: string }
 *                         forceUpdate: { type: boolean }
 *                     maintenanceMode: { type: boolean }
 *                     featureFlags:
 *                       type: object
 *                       description: showSubscriptions, showAI, showNotifications, showLeaderboard, showQuizzes, showLectures, showExams, enableRegistration, enableGuestMode, enableDownloads, enableCertificates
 *                     availableFeatures:
 *                       type: array
 *                       items: { type: string }
 *                       description: Keys from featureFlags that are currently true
 *                     settings:
 *                       type: object
 *                       description: Raw key-value map of every Setting document
 */
router.get("/config", mobileController.getMobileConfig);

module.exports = router;
