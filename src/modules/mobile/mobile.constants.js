// Maps the mobile-facing feature flag name to the underlying Setting key.
// Most are 1:1; enableRegistration reads the pre-existing allowRegistration
// setting so the /settings API's own key names never change (no breaking
// changes to a previous module) while the mobile app still gets the naming
// this endpoint was asked to expose.
const FEATURE_FLAG_MAP = [
  { key: "showSubscriptions", settingKey: "showSubscriptions" },
  { key: "showAI", settingKey: "showAI" },
  { key: "showNotifications", settingKey: "showNotifications" },
  { key: "showLeaderboard", settingKey: "showLeaderboard" },
  { key: "showQuizzes", settingKey: "showQuizzes" },
  { key: "showLectures", settingKey: "showLectures" },
  { key: "showExams", settingKey: "showExams" },
  { key: "enableRegistration", settingKey: "allowRegistration" },
  { key: "enableGuestMode", settingKey: "enableGuestMode" },
  { key: "enableDownloads", settingKey: "enableDownloads" },
  { key: "enableCertificates", settingKey: "enableCertificates" },
];

const VERSION_SETTING_KEYS = {
  LATEST: "latestVersion",
  MINIMUM: "minimumSupportedVersion",
  FORCE_UPDATE: "forceUpdate",
};

const MAINTENANCE_SETTING_KEY = "maintenanceMode";

module.exports = { FEATURE_FLAG_MAP, VERSION_SETTING_KEYS, MAINTENANCE_SETTING_KEY };
