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

// Teaching-content categories: uploads tied to a DoctorAssignment (lecture
// PDF/video/image/attachment). These are exactly the existing auto-detected
// file types — nothing new — so a caller that never sends `category` (every
// existing lecture-upload caller) keeps working exactly as before.
const TEACHING_CATEGORIES = Object.values(FILE_CATEGORIES);

// System-asset categories: never tied to a teaching assignment.
const SYSTEM_CATEGORIES = {
  LOGO: "logo",
  BANNER: "banner",
  FAVICON: "favicon",
  SPLASH: "splash",
  NOTIFICATION_IMAGE: "notification_image",
  SUBSCRIPTION_IMAGE: "subscription_image",
  APP_ASSET: "app_asset",
};

const SYSTEM_CATEGORY_VALUES = Object.values(SYSTEM_CATEGORIES);

// Expected underlying file type per system category, used only to validate
// the uploaded file's extension — never for storage. `null` means "any of
// the existing allowed file types" (the generic app_asset catch-all for
// future system assets that aren't necessarily images).
const SYSTEM_CATEGORY_FILE_TYPE = {
  [SYSTEM_CATEGORIES.LOGO]: FILE_CATEGORIES.IMAGE,
  [SYSTEM_CATEGORIES.BANNER]: FILE_CATEGORIES.IMAGE,
  [SYSTEM_CATEGORIES.FAVICON]: FILE_CATEGORIES.IMAGE,
  [SYSTEM_CATEGORIES.SPLASH]: FILE_CATEGORIES.IMAGE,
  [SYSTEM_CATEGORIES.NOTIFICATION_IMAGE]: FILE_CATEGORIES.IMAGE,
  [SYSTEM_CATEGORIES.SUBSCRIPTION_IMAGE]: FILE_CATEGORIES.IMAGE,
  [SYSTEM_CATEGORIES.APP_ASSET]: null,
};

module.exports = {
  FILE_CATEGORIES,
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE,
  TEACHING_CATEGORIES,
  SYSTEM_CATEGORIES,
  SYSTEM_CATEGORY_VALUES,
  SYSTEM_CATEGORY_FILE_TYPE,
};
