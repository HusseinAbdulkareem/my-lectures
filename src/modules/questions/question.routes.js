const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const questionValidation = require("./question.validation");
const questionController = require("./question.controller");

const router = Router();

/**
 * @swagger
 * /questions:
 *   get:
 *     summary: List questions (answer key is hidden unless the caller can manage content)
 *     tags: [Questions]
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
 *         name: quiz
 *         schema: { type: string }
 *         description: Filter by Quiz ID
 *     responses:
 *       200:
 *         description: Questions retrieved successfully
 *   post:
 *     summary: Create a question under a quiz
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quiz, text, marks, answers]
 *             properties:
 *               quiz: { type: string }
 *               text:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               explanation:
 *                 type: object
 *                 properties:
 *                   ar: { type: string }
 *                   en: { type: string }
 *               marks: { type: number }
 *               order: { type: integer }
 *               image:
 *                 type: object
 *                 description: File metadata object returned by POST /uploads
 *               answers:
 *                 type: array
 *                 minItems: 2
 *                 items:
 *                   type: object
 *                   required: [text]
 *                   properties:
 *                     text:
 *                       type: object
 *                       properties:
 *                         ar: { type: string }
 *                         en: { type: string }
 *                     isCorrect: { type: boolean }
 *                     order: { type: integer }
 *     responses:
 *       201:
 *         description: Question created successfully
 *       403:
 *         description: Forbidden
 */
router.get(
  "/",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(questionValidation.list),
  questionController.getQuestions
);
router.post(
  "/",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(questionValidation.create),
  questionController.createQuestion
);

/**
 * @swagger
 * /questions/{id}:
 *   get:
 *     summary: Get a question by ID (answer key is hidden unless the caller can manage content)
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Question retrieved successfully
 *       404:
 *         description: Question not found
 *   patch:
 *     summary: Update a question
 *     tags: [Questions]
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
 *         description: Question updated successfully
 *       404:
 *         description: Question not found
 *   delete:
 *     summary: Soft delete a question
 *     tags: [Questions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Question deleted successfully
 *       404:
 *         description: Question not found
 */
router.get(
  "/:id",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(questionValidation.getById),
  questionController.getQuestion
);
router.patch(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(questionValidation.update),
  questionController.updateQuestion
);
router.delete(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(questionValidation.remove),
  questionController.deleteQuestion
);

module.exports = router;
