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
    description: "Toggle visibility of the AI feature. While off, AI endpoints must reject requests (see middleware/featureFlag.js).",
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
];

module.exports = { DEFAULT_SETTINGS };
