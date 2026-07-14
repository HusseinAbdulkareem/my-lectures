const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can, authorize } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const { PERMISSIONS } = require("../auth/role.constants");
const subscriptionValidation = require("./subscription.validation");
const subscriptionController = require("./subscription.controller");

const router = Router();

/**
 * @swagger
 * /subscriptions:
 *   get:
 *     summary: >
 *       List subscription plans. Whether the mobile app should show
 *       subscriptions at all is controlled globally by the showSubscriptions
 *       feature flag in GET /mobile/config, not by this endpoint — plans are
 *       never deleted or forced-hidden just because that flag is off.
 *     tags: [Subscriptions]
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
 *         name: isRecommended
 *         schema: { type: boolean }
 *       - in: query
 *         name: isActive
 *         schema: { type: boolean }
 *       - in: query
 *         name: isVisible
 *         schema: { type: boolean }
 *     responses:
 *       200:
 *         description: Subscriptions retrieved successfully
 *   post:
 *     summary: Create a subscription plan
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, price, durationInDays]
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
 *               price: { type: number }
 *               currency: { type: string, example: USD }
 *               durationInDays: { type: integer }
 *               displayOrder: { type: integer }
 *               color: { type: string }
 *               badge: { type: string }
 *               image:
 *                 type: object
 *                 description: File metadata object returned by POST /uploads
 *               features:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     ar: { type: string }
 *                     en: { type: string }
 *               isRecommended: { type: boolean }
 *     responses:
 *       201:
 *         description: Subscription created successfully
 *       403:
 *         description: Forbidden
 */
router.get(
  "/",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(subscriptionValidation.list),
  subscriptionController.getSubscriptions
);
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate(subscriptionValidation.create),
  subscriptionController.createSubscription
);

/**
 * @swagger
 * /subscriptions/{id}:
 *   get:
 *     summary: Get a subscription plan by ID
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Subscription retrieved successfully
 *       404:
 *         description: Subscription not found
 *   patch:
 *     summary: >
 *       Update a subscription plan. image, color, and badge accept explicit
 *       null to clear the stored value — omitting a field leaves it
 *       unchanged.
 *     tags: [Subscriptions]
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
 *         description: Subscription updated successfully
 *       404:
 *         description: Subscription not found
 *   delete:
 *     summary: Soft delete a subscription plan (never hard-deleted)
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Subscription deleted successfully
 *       404:
 *         description: Subscription not found
 */
router.get(
  "/:id",
  authenticate,
  can(PERMISSIONS.VIEW_CONTENT),
  validate(subscriptionValidation.getById),
  subscriptionController.getSubscription
);
router.patch(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(subscriptionValidation.update),
  subscriptionController.updateSubscription
);
router.delete(
  "/:id",
  authenticate,
  authorize("admin"),
  validate(subscriptionValidation.remove),
  subscriptionController.deleteSubscription
);

module.exports = router;
