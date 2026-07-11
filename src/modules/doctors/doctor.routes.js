const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const doctorValidation = require("./doctor.validation");
const doctorController = require("./doctor.controller");

const router = Router();

/**
 * @swagger
 * /doctors:
 *   get:
 *     summary: List doctors
 *     tags: [Doctors]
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
 *         name: subject
 *         schema: { type: string }
 *         description: Filter by Subject ID
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *       - in: query
 *         name: isVisible
 *         schema: { type: boolean }
 *     responses:
 *       200:
 *         description: Doctors retrieved successfully
 *   post:
 *     summary: Create a doctor
 *     tags: [Doctors]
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
 *               subjects:
 *                 type: array
 *                 items: { type: string }
 *                 description: Subject IDs
 *     responses:
 *       201:
 *         description: Doctor created successfully
 *       403:
 *         description: Forbidden
 */
router.get(
  "/",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(doctorValidation.list),
  doctorController.getDoctors
);
router.post(
  "/",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(doctorValidation.create),
  doctorController.createDoctor
);

/**
 * @swagger
 * /doctors/{id}:
 *   get:
 *     summary: Get a doctor by ID
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Doctor retrieved successfully
 *       404:
 *         description: Doctor not found
 *   patch:
 *     summary: Update a doctor
 *     tags: [Doctors]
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
 *               subjects:
 *                 type: array
 *                 items: { type: string }
 *               isActive: { type: boolean }
 *               isVisible: { type: boolean }
 *     responses:
 *       200:
 *         description: Doctor updated successfully
 *       404:
 *         description: Doctor not found
 *   delete:
 *     summary: Soft delete a doctor
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Doctor deleted successfully
 *       404:
 *         description: Doctor not found
 */
router.get(
  "/:id",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(doctorValidation.getById),
  doctorController.getDoctor
);
router.patch(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(doctorValidation.update),
  doctorController.updateDoctor
);
router.delete(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(doctorValidation.remove),
  doctorController.deleteDoctor
);

module.exports = router;
