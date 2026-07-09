const DEFAULT_SETTINGS = [
  {
    key: "maintenanceMode",
    value: false,
    description: "Disable public access while maintenance is in progress",
  },
  {
    key: "showSubscriptions",
    value: true,
    description: "Toggle visibility of the subscriptions feature",
  },
  {
    key: "allowRegistration",
    value: true,
    description: "Allow new users to self-register",
  },
];

module.exports = { DEFAULT_SETTINGS };
