const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { authorize, can } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const studentValidation = require("./student.validation");
const studentController = require("./student.controller");

const router = Router();

/**
 * @swagger
 * /students:
 *   get:
 *     summary: >
 *       List students. Admins see every student. Doctors only see students
 *       reachable through their own ownership chain (DoctorAssignment ->
 *       Lectures -> Quizzes -> Attempts -> Student) — never the full roster.
 *       Students are never created here; they self-register via
 *       POST /auth/register.
 *     tags: [Students]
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
 *         description: Students retrieved successfully
 */
router.get(
  "/",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(studentValidation.list),
  studentController.getStudents
);

/**
 * @swagger
 * /students/{id}:
 *   get:
 *     summary: Get a student by ID, including stage, user, attempts, and subscription (null if none)
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Student retrieved successfully
 *       404:
 *         description: Student not found (or, for a doctor, not within their ownership scope)
 *   patch:
 *     summary: Update a student. Admin only.
 *     tags: [Students]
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
 *         description: Student updated successfully
 *       403:
 *         description: Forbidden (admin only)
 *       404:
 *         description: Student not found
 *   delete:
 *     summary: Soft delete a student. Admin only.
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Student deleted successfully
 *       403:
 *         description: Forbidden (admin only)
 *       404:
 *         description: Student not found
 */
router.get(
  "/:id",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(studentValidation.getById),
  studentController.getStudent
);
router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(studentValidation.update),
  studentController.updateStudent
);
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(studentValidation.remove),
  studentController.deleteStudent
);

/**
 * @swagger
 * /students/{id}/restore:
 *   patch:
 *     summary: Restore a soft-deleted student. Admin only.
 *     tags: [Students]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Student restored successfully
 *       403:
 *         description: Forbidden (admin only)
 *       404:
 *         description: Deleted student not found
 */
router.patch(
  "/:id/restore",
  authenticate,
  authorize("admin"),
  validate(studentValidation.restore),
  studentController.restoreStudent
);

module.exports = router;
