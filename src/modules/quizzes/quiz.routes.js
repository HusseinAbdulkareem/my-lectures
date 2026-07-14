const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const quizValidation = require("./quiz.validation");
const quizController = require("./quiz.controller");

const router = Router();

/**
 * @swagger
 * /quizzes:
 *   get:
 *     summary: List quizzes
 *     tags: [Quizzes]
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
 *       - in: query
 *         name: subject
 *         schema: { type: string }
 *       - in: query
 *         name: lecture
 *         schema: { type: string }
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
 *         description: Quizzes retrieved successfully
 *   post:
 *     summary: Create a quiz
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, lecture, duration, passingScore]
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
 *               lecture: { type: string, description: Lecture ID; assignment, stage, subject, and doctor are derived server-side }
 *               duration: { type: number, description: Minutes }
 *               passingScore: { type: number, description: Percentage 0-100 }
 *               totalMarks: { type: number }
 *               maxAttempts: { type: integer }
 *               randomizeQuestions: { type: boolean }
 *               randomizeAnswers: { type: boolean }
 *               showResultImmediately: { type: boolean }
 *               showCorrectAnswers: { type: boolean }
 *               startDate: { type: string, format: date-time }
 *               endDate: { type: string, format: date-time }
 *               order: { type: integer }
 *               isPublished: { type: boolean }
 *     responses:
 *       201:
 *         description: Quiz created successfully
 *       403:
 *         description: Forbidden
 */
router.get(
  "/",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(quizValidation.list),
  quizController.getQuizzes
);
router.post(
  "/",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(quizValidation.create),
  quizController.createQuiz
);

/**
 * @swagger
 * /quizzes/{id}:
 *   get:
 *     summary: Get a quiz by ID
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Quiz retrieved successfully
 *       404:
 *         description: Quiz not found
 *   patch:
 *     summary: >
 *       Update a quiz. startDate and endDate accept explicit null to clear
 *       the stored date — omitting a field leaves it unchanged. Ordering
 *       (endDate on/after startDate) is validated against the final state
 *       after this patch is applied.
 *     tags: [Quizzes]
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
 *         description: Quiz updated successfully
 *       404:
 *         description: Quiz not found
 *   delete:
 *     summary: Soft delete a quiz
 *     tags: [Quizzes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Quiz deleted successfully
 *       404:
 *         description: Quiz not found
 */
router.get(
  "/:id",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(quizValidation.getById),
  quizController.getQuiz
);
router.patch(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(quizValidation.update),
  quizController.updateQuiz
);
router.delete(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(quizValidation.remove),
  quizController.deleteQuiz
);

module.exports = router;
