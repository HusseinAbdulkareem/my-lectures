const multer = require("multer");
const path = require("path");

const ApiError = require("../utils/ApiError");
const { ALLOWED_EXTENSIONS, MAX_FILE_SIZE } = require("../modules/uploads/upload.constants");

const ALL_ALLOWED_EXTENSIONS = Object.values(ALLOWED_EXTENSIONS).flat();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (!ALL_ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(ApiError.badRequest(`Unsupported file extension: ${ext}`));
  }

  cb(null, true);
};

const uploader = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

const single = (fieldName) => (req, res, next) => {
  uploader.single(fieldName)(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      return next(ApiError.badRequest(err.message));
    }

    if (err) {
      return next(err);
    }

    next();
  });
};

module.exports = { single };
