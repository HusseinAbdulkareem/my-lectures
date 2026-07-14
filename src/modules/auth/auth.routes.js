const { Router } = require("express");

const validate = require("../../middleware/validate");
const {
  loginLimiter,
  registerLimiter,
  refreshLimiter,
  logoutLimiter,
  passwordResetLimiter,
} = require("../../middleware/authRateLimit");
const authValidation = require("./auth.validation");
const authController = require("./auth.controller");

const router = Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: >
 *       Self-registration for students only (Dashboard never creates students).
 *       Creates the User, the linked Student profile, and the Student->Stage
 *       link atomically in one transaction — all three succeed or none do.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password, stageId]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               stageId:
 *                 type: string
 *                 description: Must reference an active, visible, non-deleted Stage.
 *     responses:
 *       201:
 *         description: Registration successful
 *       400:
 *         description: Stage does not exist, is inactive, or is not visible
 *       409:
 *         description: A user with this email already exists
 */
router.post("/register", registerLimiter, validate(authValidation.register), authController.register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: >
 *       Log in with email and password. `platform` selects the session type:
 *       "dashboard" (default, for backward compatibility — 24h session,
 *       revoked instantly on disable/delete/password-change/logout) or
 *       "mobile" (persistent via silent refresh; a new mobile login
 *       invalidates every other mobile session immediately). Dashboard and
 *       mobile sessions never affect each other.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               platform:
 *                 type: string
 *                 enum: [dashboard, mobile]
 *                 default: dashboard
 *               deviceId:
 *                 type: string
 *                 description: Optional device/session identifier, recorded on the refresh token.
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", loginLimiter, validate(authValidation.login), authController.login);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Exchange a refresh token for a new access/refresh token pair
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Token refreshed successfully
 *       401:
 *         description: Invalid or expired refresh token
 */
router.post("/refresh", refreshLimiter, validate(authValidation.refresh), authController.refresh);

// These paths are intentionally protected before password-reset handlers are
// introduced, so future endpoints cannot accidentally ship without throttling.
router.use(["/forgot-password", "/reset-password"], passwordResetLimiter);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: >
 *       Revoke a refresh token and immediately invalidate every other active
 *       session on the same platform for this account. Only a currently
 *       active (non-expired, non-revoked) refresh token is accepted — an
 *       expired, already-revoked, rotated-away-from, or previously-used
 *       token is rejected and has no effect on any session.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refreshToken]
 *             properties:
 *               refreshToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Logout successful
 *       401:
 *         description: Session expired — the refresh token is expired, revoked, or unknown
 */
router.post("/logout", logoutLimiter, validate(authValidation.logout), authController.logout);

module.exports = router;
