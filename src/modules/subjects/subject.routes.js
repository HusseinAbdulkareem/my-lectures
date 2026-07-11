const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const subjectValidation = require("./subject.validation");
const subjectController = require("./subject.controller");

const router = Router();

/**
 * @swagger
 * /subjects:
 *   get:
 *     summary: List subjects
 *     tags: [Subjects]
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
 *         name: stage
 *         schema: { type: string }
 *         description: Filter by Stage ID
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *       - in: query
 *         name: isVisible
 *         schema: { type: boolean }
 *     responses:
 *       200:
 *         description: Subjects retrieved successfully
 *   post:
 *     summary: Create a subject
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, stage]
 *             properties:
 *               name:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               description:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               stage:
 *                 type: string
 *                 description: Stage ID
 *     responses:
 *       201:
 *         description: Subject created successfully
 *       403:
 *         description: Forbidden
 */
router.get(
  "/",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(subjectValidation.list),
  subjectController.getSubjects
);
router.post(
  "/",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(subjectValidation.create),
  subjectController.createSubject
);

/**
 * @swagger
 * /subjects/{id}:
 *   get:
 *     summary: Get a subject by ID
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Subject retrieved successfully
 *       404:
 *         description: Subject not found
 *   patch:
 *     summary: Update a subject
 *     tags: [Subjects]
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
 *               name:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               description:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               stage:
 *                 type: string
 *               isActive: { type: boolean }
 *               isVisible: { type: boolean }
 *     responses:
 *       200:
 *         description: Subject updated successfully
 *       404:
 *         description: Subject not found
 *   delete:
 *     summary: Soft delete a subject
 *     tags: [Subjects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Subject deleted successfully
 *       404:
 *         description: Subject not found
 */
router.get(
  "/:id",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(subjectValidation.getById),
  subjectController.getSubject
);
router.patch(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(subjectValidation.update),
  subjectController.updateSubject
);
router.delete(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(subjectValidation.remove),
  subjectController.deleteSubject
);

module.exports = router;
