const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const attemptValidation = require("./attempt.validation");
const attemptController = require("./attempt.controller");

const router = Router();

/**
 * @swagger
 * /attempts:
 *   get:
 *     summary: List quiz attempts (students only see their own; content managers can filter by student/quiz)
 *     tags: [Attempts]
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
 *         name: quiz
 *         schema: { type: string }
 *       - in: query
 *         name: student
 *         schema: { type: string }
 *         description: Student profile ID. Only honored for callers who can manage content
 *       - in: query
 *         name: passed
 *         schema: { type: boolean }
 *     responses:
 *       200:
 *         description: Attempts retrieved successfully
 *   post:
 *     summary: Start a new quiz attempt
 *     tags: [Attempts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quiz]
 *             properties:
 *               quiz: { type: string }
 *     responses:
 *       201:
 *         description: Attempt started successfully. `student` stores the caller's Student profile ID (not their User ID).
 *       400:
 *         description: Quiz not published, outside its date window, or max attempts reached
 *       404:
 *         description: No student profile is linked to the authenticated account
 */
router.get(
  "/",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(attemptValidation.list),
  attemptController.getAttempts
);
router.post(
  "/",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(attemptValidation.start),
  attemptController.startAttempt
);

/**
 * @swagger
 * /attempts/{id}:
 *   get:
 *     summary: >
 *       Get an attempt's result. Ownership is checked against the caller's own
 *       Student profile (resolved from the authenticated User), not their raw
 *       User ID. Content managers bypass ownership. The `student` field is
 *       populated with the Student profile and a minimal, safe subset of the
 *       linked User (name and email only — never the password).
 *     tags: [Attempts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Attempt retrieved successfully
 *       403:
 *         description: Forbidden — not the owning student and not a content manager
 *       404:
 *         description: Attempt not found
 */
router.get(
  "/:id",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(attemptValidation.getById),
  attemptController.getAttempt
);

/**
 * @swagger
 * /attempts/{id}/submit:
 *   post:
 *     summary: Submit answers for an in-progress attempt (automatically scored)
 *     tags: [Attempts]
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
 *             required: [answers]
 *             properties:
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [question]
 *                   properties:
 *                     question: { type: string }
 *                     selectedAnswer: { type: string, nullable: true }
 *     responses:
 *       200:
 *         description: Attempt submitted successfully
 *       400:
 *         description: Attempt already submitted, or a question does not belong to this quiz
 *       403:
 *         description: Forbidden — the attempt does not belong to your Student profile
 *       404:
 *         description: No student profile is linked to the authenticated account
 */
router.post(
  "/:id/submit",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(attemptValidation.submit),
  attemptController.submitAttempt
);

module.exports = router;
