const noopProvider = require("./noop.provider");

// Add real push providers here later (e.g. fcm.provider.js, onesignal.provider.js),
// each implementing the same { send(notification, recipients) } contract as
// noop.provider.js. Switching providers is then just NOTIFICATION_PROVIDER in
// .env — no changes to notification.service.js, controllers, or the API.
const PROVIDERS = {
  noop: noopProvider,
};

const getNotificationProvider = () => {
  const providerName = process.env.NOTIFICATION_PROVIDER || "noop";
  const provider = PROVIDERS[providerName];

  if (!provider) {
    throw new Error(`Unknown notification provider: ${providerName}`);
  }

  return provider;
};

module.exports = { getNotificationProvider };
