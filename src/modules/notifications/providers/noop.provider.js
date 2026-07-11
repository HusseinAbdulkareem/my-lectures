// Default delivery provider — no real push service is wired up yet.
// Every provider in this folder must implement the same contract:
//   send(notification, recipients) -> Promise<{ provider, status, attempted }>
// so notification.service.js never needs to change when a real provider
// (FCM, OneSignal, ...) replaces this one.

const send = async (notification, recipients = []) => {
  console.log(
    `[notifications:noop] Would deliver "${notification.title?.en || notification._id}" to ${recipients.length} recipient(s)`
  );

  return { provider: "noop", status: "skipped", attempted: recipients.length };
};

module.exports = { send };
