const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { authorize } = require("../../middleware/roles");
const roleController = require("./role.controller");

const router = Router();

/**
 * @swagger
 * /roles:
 *   get:
 *     summary: List all roles
 *     tags: [Roles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Roles retrieved successfully
 *       403:
 *         description: Forbidden
 */
router.get("/", authenticate, authorize("admin"), roleController.getRoles);

module.exports = router;
