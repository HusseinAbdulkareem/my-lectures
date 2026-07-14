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
 *         name: stage
 *         schema: { type: string }
 *         description: Filter by assigned Stage ID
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
 *     deprecated: true
 *     summary: >
 *       Create a doctor. Deprecated — prefer POST /administrative-accounts
 *       with role: "doctor", the single canonical account-creation API. Kept
 *       for backward compatibility; internally delegates to the same
 *       implementation, so behavior is identical either way.
 *     tags: [Doctors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, assignments]
 *             properties:
 *               name:
 *                 oneOf:
 *                   - type: string
 *                   - type: object
 *                     required: [ar, en]
 *                     properties:
 *                       ar: { type: string }
 *                       en: { type: string }
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *               description:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               assignments:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [stage, subject]
 *                   properties:
 *                     stage: { type: string }
 *                     subject: { type: string }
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
 *                 oneOf:
 *                   - type: string
 *                   - type: object
 *                     properties:
 *                       ar: { type: string }
 *                       en: { type: string }
 *               email:
 *                 type: string
 *                 format: email
 *               description:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               assignments:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     stage: { type: string }
 *                     subject: { type: string }
 *               isActive: { type: boolean }
 *               isVisible: { type: boolean }
 *     responses:
 *       200:
 *         description: Doctor updated successfully
 *       404:
 *         description: Doctor not found
 *   delete:
 *     summary: Delete a doctor account and unreferenced assignments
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
