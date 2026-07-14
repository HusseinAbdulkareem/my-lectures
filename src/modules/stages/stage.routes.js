const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const stageValidation = require("./stage.validation");
const stageController = require("./stage.controller");

const router = Router();

/**
 * @swagger
 * /stages:
 *   get:
 *     summary: >
 *       List stages. Public (no token required) so the mobile app can offer a
 *       stage picker before registration; anonymous and student callers only
 *       ever receive active, visible, non-deleted stages. An authenticated
 *       admin/doctor token additionally sees inactive/hidden stages.
 *     tags: [Stages]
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
 *         name: isActive
 *         schema: { type: boolean }
 *       - in: query
 *         name: isVisible
 *         schema: { type: boolean }
 *     responses:
 *       200:
 *         description: Stages retrieved successfully
 *   post:
 *     summary: Create a stage
 *     tags: [Stages]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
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
 *               order:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Stage created successfully
 *       403:
 *         description: Forbidden
 */
router.get(
  "/",
  authenticate.optional,
  validate(stageValidation.list),
  stageController.getStages
);
router.post(
  "/",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(stageValidation.create),
  stageController.createStage
);

/**
 * @swagger
 * /stages/{id}:
 *   get:
 *     summary: Get a stage by ID. Public; same visibility rules as the list endpoint.
 *     tags: [Stages]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Stage retrieved successfully
 *       404:
 *         description: Stage not found
 *   patch:
 *     summary: Update a stage
 *     tags: [Stages]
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
 *               order:
 *                 type: integer
 *               isActive: { type: boolean }
 *               isVisible: { type: boolean }
 *     responses:
 *       200:
 *         description: Stage updated successfully
 *       404:
 *         description: Stage not found
 *   delete:
 *     summary: Soft delete a stage
 *     tags: [Stages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Stage deleted successfully
 *       404:
 *         description: Stage not found
 */
router.get(
  "/:id",
  authenticate.optional,
  validate(stageValidation.getById),
  stageController.getStage
);
router.patch(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(stageValidation.update),
  stageController.updateStage
);
router.delete(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(stageValidation.remove),
  stageController.deleteStage
);

module.exports = router;
