const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { authorize } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const administrativeAccountValidation = require("./administrativeAccount.validation");
const administrativeAccountController = require("./administrativeAccount.controller");

const router = Router();

// The single account-management surface for admin + doctor accounts.
// Admin-only end to end — doctors never reach any route below, including
// their own account (self-service profile edits stay on /doctors).
router.use(authenticate, authorize("admin"));

/**
 * @swagger
 * /administrative-accounts:
 *   get:
 *     summary: List admin and doctor accounts in one unified list. Assignments are only present for doctor accounts.
 *     tags: [AdministrativeAccounts]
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
 *         name: role
 *         schema: { type: string, enum: [admin, doctor] }
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *     responses:
 *       200:
 *         description: Administrative accounts retrieved successfully
 *   post:
 *     summary: >
 *       Create an admin or doctor account. role=admin creates only a User.
 *       role=doctor creates a User, a Doctor profile, and its
 *       DoctorAssignments atomically — assignments are mandatory for doctors.
 *     tags: [AdministrativeAccounts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, role]
 *             properties:
 *               name: { type: string }
 *               email: { type: string, format: email }
 *               password: { type: string, format: password, minLength: 8 }
 *               role: { type: string, enum: [admin, doctor] }
 *               assignments:
 *                 type: array
 *                 description: Required when role is doctor; ignored when role is admin.
 *                 items:
 *                   type: object
 *                   required: [stage, subject]
 *                   properties:
 *                     stage: { type: string }
 *                     subject: { type: string }
 *     responses:
 *       201:
 *         description: Administrative account created successfully
 *       400:
 *         description: Assignments missing for a doctor account
 *       409:
 *         description: A user with this email already exists
 */
router.get("/", validate(administrativeAccountValidation.list), administrativeAccountController.getAccounts);
router.post("/", validate(administrativeAccountValidation.create), administrativeAccountController.createAccount);

/**
 * @swagger
 * /administrative-accounts/{id}:
 *   get:
 *     summary: Get one admin or doctor account by ID (the account's User ID). Assignments are only present for doctor accounts.
 *     tags: [AdministrativeAccounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Administrative account retrieved successfully
 *       404:
 *         description: Administrative account not found
 *   patch:
 *     summary: >
 *       Update an account. Assignments are synced normally while role stays
 *       doctor, and silently ignored while role stays admin. Changing role
 *       between admin and doctor is not allowed.
 *     tags: [AdministrativeAccounts]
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
 *               name: { type: string }
 *               email: { type: string, format: email }
 *               assignments:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     stage: { type: string }
 *                     subject: { type: string }
 *               isActive: { type: boolean }
 *     responses:
 *       200:
 *         description: Administrative account updated successfully
 *       400:
 *         description: Attempted to change the account's role
 *       404:
 *         description: Administrative account not found
 *   delete:
 *     summary: >
 *       Delete an account. Admin accounts remove only the User. Doctor
 *       accounts keep the existing delete logic (Doctor, DoctorAssignments,
 *       refresh tokens, User).
 *     tags: [AdministrativeAccounts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Administrative account deleted successfully
 *       404:
 *         description: Administrative account not found
 */
router.get("/:id", validate(administrativeAccountValidation.getById), administrativeAccountController.getAccount);
router.patch("/:id", validate(administrativeAccountValidation.update), administrativeAccountController.updateAccount);
router.delete(
  "/:id",
  validate(administrativeAccountValidation.remove),
  administrativeAccountController.deleteAccount
);

module.exports = router;
