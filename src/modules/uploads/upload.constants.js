const FILE_CATEGORIES = {
  IMAGE: "image",
  VIDEO: "video",
  DOCUMENT: "document",
};

const ALLOWED_EXTENSIONS = {
  [FILE_CATEGORIES.IMAGE]: [".jpg", ".jpeg", ".png", ".webp"],
  [FILE_CATEGORIES.VIDEO]: [".mp4", ".mov", ".mkv"],
  [FILE_CATEGORIES.DOCUMENT]: [".pdf"],
};

const MAX_FILE_SIZE = 500 * 1024 * 1024;

module.exports = { FILE_CATEGORIES, ALLOWED_EXTENSIONS, MAX_FILE_SIZE };
