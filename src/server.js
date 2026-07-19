require("./config/env");

const app = require("./app");
const { connectDB } = require("./config/prisma");

// Defensive process-level safety nets. Every request-path async error is
// already caught by catchAsync and turned into a proper HTTP response —
// these only fire for something outside that lifecycle. unhandledRejection
// is logged (not fatal) since nothing here relies on it to be recoverable;
// uncaughtException exits so a process manager (pm2/docker/systemd) restarts
// into a clean state rather than continuing in an undefined one.
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  process.exit(1);
});

const start = async () => {
  // Awaited so the HTTP server never starts accepting requests before the
  // database connection is actually established — connectDB exits the
  // process itself on failure (see config/prisma.js), so there is no
  // window where requests can hang or fail unpredictably against a
  // not-yet-connected database.
  await connectDB();

  app.listen(process.env.PORT || 5050, () => {
    console.log("Backend server is running");
  });
};

start();
