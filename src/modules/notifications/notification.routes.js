const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can, authorize } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const notificationValidation = require("./notification.validation");
const notificationController = require("./notification.controller");

const router = Router();

/**
 * @swagger
 * /notifications:
 *   get:
 *     summary: >
 *       List notifications. Content managers see everything with full filters.
 *       Everyone else only sees notifications that are published, inside their
 *       schedule/expiration window, and targeted at them (all users, their
 *       role, their stage, or specifically their user ID).
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: sort
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [general, lecture, quiz, subscription, update, promotion, custom] }
 *       - in: query
 *         name: isPublished
 *         schema: { type: boolean }
 *         description: Only honored for callers who can manage content
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *       - in: query
 *         name: isVisible
 *         schema: { type: boolean }
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully
 *   post:
 *     summary: Create a notification
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, body, targetAudience]
 *             properties:
 *               title:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               body:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               image:
 *                 type: object
 *                 description: File metadata object returned by POST /uploads
 *               type:
 *                 type: string
 *                 enum: [general, lecture, quiz, subscription, update, promotion, custom]
 *               targetAudience:
 *                 type: object
 *                 required: [type]
 *                 properties:
 *                   type:
 *                     type: string
 *                     enum: [all, students, doctors, specific_stage, specific_users]
 *                   stage: { type: string, description: Required when type=specific_stage }
 *                   users:
 *                     type: array
 *                     items: { type: string }
 *                     description: Required when type=specific_users
 *               publishImmediately: { type: boolean }
 *               scheduledPublishDate:
 *                 type: string
 *                 format: date-time
 *                 description: Required when publishImmediately=false
 *               expirationDate: { type: string, format: date-time }
 *               isPublished: { type: boolean }
 *     responses:
 *       201:
 *         description: Notification created successfully
 *       403:
 *         description: Forbidden
 */
router.get(
  "/",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(notificationValidation.list),
  notificationController.getNotifications
);
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate(notificationValidation.create),
  notificationController.createNotification
);

/**
 * @swagger
 * /notifications/{id}:
 *   get:
 *     summary: Get a notification by ID (visibility rules same as the list endpoint)
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Notification retrieved successfully
 *       404:
 *         description: Notification not found (or not visible to the caller)
 *   patch:
 *     summary: >
 *       Update a notification. image, scheduledPublishDate, and
 *       expirationDate accept explicit null to clear the stored value —
 *       omitting a field leaves it unchanged.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Notification updated successfully
 *       404:
 *         description: Notification not found
 *   delete:
 *     summary: Soft delete a notification
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Notification deleted successfully
 *       404:
 *         description: Notification not found
 */
router.get(
  "/:id",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(notificationValidation.getById),
  notificationController.getNotification
);
router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(notificationValidation.update),
  notificationController.updateNotification
);
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(notificationValidation.remove),
  notificationController.deleteNotification
);

module.exports = router;
