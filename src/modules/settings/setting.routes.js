const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { authorize } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const settingValidation = require("./setting.validation");
const settingController = require("./setting.controller");

const router = Router();

/**
 * @swagger
 * /settings:
 *   get:
 *     summary: Get all application settings
 *     tags: [Settings]
 *     responses:
 *       200:
 *         description: Settings retrieved successfully
 */
router.get("/", settingController.getSettings);

/**
 * @swagger
 * /settings/{key}:
 *   patch:
 *     summary: Update a setting value
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [value]
 *             properties:
 *               value: {}
 *     responses:
 *       200:
 *         description: Setting updated successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Setting not found
 */
router.patch(
  "/:key",
  authenticate,
  authorize("admin"),
  validate(settingValidation.updateSetting),
  settingController.updateSetting
);

module.exports = router;
