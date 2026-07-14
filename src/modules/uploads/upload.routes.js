const { Router } = require("express");

const authenticate = require("../../middleware/auth");
const { can } = require("../../middleware/roles");
const validate = require("../../middleware/validate");
const upload = require("../../middleware/upload");
const { PERMISSIONS } = require("../auth/role.constants");
const uploadValidation = require("./upload.validation");
const uploadController = require("./upload.controller");

const router = Router();

/**
 * @swagger
 * /uploads:
 *   post:
 *     summary: >
 *       Upload a file. Two upload types share this one endpoint:
 *       Teaching upload (category omitted, or one of image/video/document) —
 *       assignmentId is required and ownership is enforced as before.
 *       System upload (category is one of logo/banner/favicon/splash/
 *       notification_image/subscription_image/app_asset) — assignmentId is
 *       not required and is ignored if sent; admin only.
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               category:
 *                 type: string
 *                 description: >
 *                   Optional. image/video/document for a teaching upload
 *                   (auto-detected from the file extension if omitted), or a
 *                   system category (logo, banner, favicon, splash,
 *                   notification_image, subscription_image, app_asset).
 *               assignmentId:
 *                 type: string
 *                 description: Required DoctorAssignment ID for teaching uploads; not used for system uploads.
 *     responses:
 *       201:
 *         description: File uploaded successfully
 *       400:
 *         description: Unsupported file extension, file too large, missing file, or missing assignmentId for a teaching upload
 *       403:
 *         description: A non-admin attempted a system upload
 *   get:
 *     summary: List uploaded assets
 *     tags: [Uploads]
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
 *         name: category
 *         schema: { type: string, enum: [image, video, document, logo, banner, favicon, splash, notification_image, subscription_image, app_asset] }
 *       - in: query
 *         name: provider
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Uploads retrieved successfully
 */
router.post(
  "/",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  upload.single("file"),
  validate(uploadValidation.create),
  uploadController.uploadFile
);
router.get(
  "/",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(uploadValidation.list),
  uploadController.getUploads
);

/**
 * @swagger
 * /uploads/{id}:
 *   get:
 *     summary: Get an uploaded asset by ID
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Upload retrieved successfully
 *       404:
 *         description: Upload not found
 *   delete:
 *     summary: Delete an uploaded asset (removes the DB record and the physical file)
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Upload deleted successfully
 *       404:
 *         description: Upload not found
 */
router.get(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(uploadValidation.getById),
  uploadController.getUpload
);
router.delete(
  "/:id",
  authenticate,
  can(PERMISSIONS.MANAGE_CONTENT),
  validate(uploadValidation.remove),
  uploadController.deleteUpload
);

module.exports = router;
