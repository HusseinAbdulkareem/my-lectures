const DEFAULT_SETTINGS = [
  {
    key: "maintenanceMode",
    value: false,
    description: "Disable public access while maintenance is in progress",
  },
  {
    key: "showSubscriptions",
    value: true,
    description: "Toggle visibility of the subscriptions feature. Subscription plans are never deleted when this is off — only hidden from the mobile app.",
  },
  {
    key: "allowRegistration",
    value: true,
    description: "Allow new users to self-register (exposed to the mobile app as enableRegistration)",
  },
  {
    key: "showAI",
    value: true,
    description: "Toggle visibility of the AI feature (not yet implemented — reserved flag)",
  },
  {
    key: "showNotifications",
    value: true,
    description: "Toggle visibility of the notifications feature",
  },
  {
    key: "showLeaderboard",
    value: true,
    description: "Toggle visibility of the leaderboard feature",
  },
  {
    key: "showQuizzes",
    value: true,
    description: "Toggle visibility of the quizzes feature",
  },
  {
    key: "showLectures",
    value: true,
    description: "Toggle visibility of the lectures feature",
  },
  {
    key: "showExams",
    value: true,
    description: "Toggle visibility of the exams feature",
  },
  {
    key: "forceUpdate",
    value: false,
    description: "Force mobile clients below minimumSupportedVersion to update before continuing",
  },
  {
    key: "minimumSupportedVersion",
    value: "1.0.0",
    description: "Lowest mobile app version allowed to use the API",
  },
  {
    key: "latestVersion",
    value: "1.0.0",
    description: "Latest available mobile app version",
  },
  {
    key: "enableGuestMode",
    value: false,
    description: "Allow browsing the mobile app without an account",
  },
  {
    key: "enableDownloads",
    value: true,
    description: "Allow downloading lecture content for offline use",
  },
  {
    key: "enableCertificates",
    value: false,
    description: "Toggle visibility of the certificates feature",
  },

  // Application identity
  {
    key: "appName",
    value: "منصة محاضراتي",
    description: "Application display name shown across the dashboard and mobile app",
  },
  {
    key: "appLogo",
    value: null,
    description: "Application logo — file metadata from POST /uploads, or null",
  },
  {
    key: "appDescription",
    value: "",
    description: "Short application description shown on marketing/about surfaces",
  },
  {
    key: "supportEmail",
    value: "",
    description: "Support contact email shown to end users",
  },
  {
    key: "supportPhone",
    value: "",
    description: "Support contact phone number shown to end users",
  },
  {
    key: "copyrightText",
    value: "",
    description: "Footer copyright text",
  },

  // Mobile application
  {
    key: "maintenanceMessage",
    value: "",
    description: "Message shown to mobile clients while maintenanceMode is on",
  },
  {
    key: "downloadUrl",
    value: "",
    description: "Public app store / APK download URL",
  },

  // Feature flags
  {
    key: "showComments",
    value: false,
    description: "Toggle visibility of the comments feature (not yet implemented — reserved flag)",
  },
  {
    key: "showBookmarks",
    value: false,
    description: "Toggle visibility of the bookmarks feature (not yet implemented — reserved flag)",
  },

  // General configuration
  {
    key: "defaultLanguage",
    value: "ar",
    description: "Default application language code (ar/en)",
  },
  {
    key: "timezone",
    value: "Asia/Baghdad",
    description: "Default timezone used for displaying dates across the app",
  },
  {
    key: "currency",
    value: "IQD",
    description: "Default currency code used where a subscription plan does not specify its own",
  },
  {
    key: "isRTL",
    value: true,
    description: "Default text direction (right-to-left) for the mobile app",
  },

  // Media
  {
    key: "favicon",
    value: null,
    description: "Browser tab favicon — file metadata from POST /uploads, or null",
  },
  {
    key: "splashImage",
    value: null,
    description: "Mobile app splash screen image — file metadata from POST /uploads, or null",
  },
  {
    key: "defaultThumbnail",
    value: null,
    description: "Fallback thumbnail used when a lecture has no thumbnail of its own — file metadata from POST /uploads, or null",
  },
];

// Explicit whitelist for GET /settings (public, unauthenticated — the mobile
// app reads it before login). Every key seeded above is a feature flag,
// branding, or contact value that is meant to be public; deriving the
// whitelist from DEFAULT_SETTINGS keeps it in sync automatically. Any key
// written directly to the database outside this list (e.g. a future
// internal-only value) is never exposed by GET /settings.
const PUBLIC_SETTING_KEYS = DEFAULT_SETTINGS.map((setting) => setting.key);

module.exports = { DEFAULT_SETTINGS, PUBLIC_SETTING_KEYS };
