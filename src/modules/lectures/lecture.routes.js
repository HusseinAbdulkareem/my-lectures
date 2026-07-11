const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const lectureValidation = require("./lecture.validation");
const lectureController = require("./lecture.controller");

const router = Router();

/**
 * @swagger
 * /lectures:
 *   get:
 *     summary: List lectures
 *     tags: [Lectures]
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
 *         description: e.g. "order" or "-createdAt"
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: stage
 *         schema: { type: string }
 *       - in: query
 *         name: subject
 *         schema: { type: string }
 *       - in: query
 *         name: doctor
 *         schema: { type: string }
 *       - in: query
 *         name: isFree
 *         schema: { type: boolean }
 *       - in: query
 *         name: isPremium
 *         schema: { type: boolean }
 *       - in: query
 *         name: isPublished
 *         schema: { type: boolean }
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *       - in: query
 *         name: isVisible
 *         schema: { type: boolean }
 *     responses:
 *       200:
 *         description: Lectures retrieved successfully
 *   post:
 *     summary: Create a lecture
 *     tags: [Lectures]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, stage, subject, doctor]
 *             properties:
 *               title:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               description:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               stage: { type: string, description: Stage ID }
 *               subject: { type: string, description: Subject ID }
 *               doctor: { type: string, description: Doctor ID }
 *               order: { type: integer }
 *               thumbnail:
 *                 type: object
 *                 description: File metadata object returned by POST /uploads
 *                 properties:
 *                   url: { type: string }
 *                   provider: { type: string }
 *                   originalName: { type: string }
 *                   mimeType: { type: string }
 *                   size: { type: number }
 *               video:
 *                 type: object
 *                 description: File metadata object returned by POST /uploads
 *                 properties:
 *                   url: { type: string }
 *                   provider: { type: string }
 *                   originalName: { type: string }
 *                   mimeType: { type: string }
 *                   size: { type: number }
 *                   duration: { type: number }
 *               pdf:
 *                 type: object
 *                 description: File metadata object returned by POST /uploads
 *                 properties:
 *                   url: { type: string }
 *                   provider: { type: string }
 *                   originalName: { type: string }
 *                   mimeType: { type: string }
 *                   size: { type: number }
 *               attachments:
 *                 type: array
 *                 items:
 *                   type: object
 *                   description: File metadata object returned by POST /uploads
 *                   properties:
 *                     url: { type: string }
 *                     provider: { type: string }
 *                     originalName: { type: string }
 *                     mimeType: { type: string }
 *                     size: { type: number }
 *               estimatedDuration: { type: number }
 *               isFree: { type: boolean }
 *               isPremium: { type: boolean }
 *               isPublished: { type: boolean }
 *     responses:
 *       201:
 *         description: Lecture created successfully
 *       403:
 *         description: Forbidden
 */
router.get(
  "/",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(lectureValidation.list),
  lectureController.getLectures
);
router.post(
  "/",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(lectureValidation.create),
  lectureController.createLecture
);

/**
 * @swagger
 * /lectures/{id}:
 *   get:
 *     summary: Get a lecture by ID
 *     tags: [Lectures]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Lecture retrieved successfully
 *       404:
 *         description: Lecture not found
 *   patch:
 *     summary: Update a lecture
 *     tags: [Lectures]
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
 *             properties:
 *               title:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               description:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               stage: { type: string }
 *               subject: { type: string }
 *               doctor: { type: string }
 *               order: { type: integer }
 *               estimatedDuration: { type: number }
 *               isFree: { type: boolean }
 *               isPremium: { type: boolean }
 *               isPublished: { type: boolean }
 *               isActive: { type: boolean }
 *               isVisible: { type: boolean }
 *     responses:
 *       200:
 *         description: Lecture updated successfully
 *       404:
 *         description: Lecture not found
 *   delete:
 *     summary: Soft delete a lecture
 *     tags: [Lectures]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Lecture deleted successfully
 *       404:
 *         description: Lecture not found
 */
router.get(
  "/:id",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(lectureValidation.getById),
  lectureController.getLecture
);
router.patch(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(lectureValidation.update),
  lectureController.updateLecture
);
router.delete(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(lectureValidation.remove),
  lectureController.deleteLecture
);

module.exports = router;
