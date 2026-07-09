const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const userController = require("./user.controller");

const router = Router();

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get the authenticated user's profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/me", authenticate, userController.getMe);

module.exports = router;
