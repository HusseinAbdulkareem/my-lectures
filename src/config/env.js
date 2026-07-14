const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const Joi = require("joi");

const envPath = path.resolve(__dirname, "../../.env");
const envExamplePath = path.resolve(__dirname, "../../.env.example");

if (process.env.NODE_ENV !== "production" && !fs.existsSync(envPath) && fs.existsSync(envExamplePath)) {
  fs.copyFileSync(envExamplePath, envPath);
  console.log(`No .env file found. Created one from .env.example at ${envPath}`);
}

const result = dotenv.config({ path: envPath });

if (result.error) {
  console.warn(
    `Warning: could not load env file at ${envPath} (${result.error.message}). Relying on process.env as-is.`
  );
} else {
  console.log(`Loaded environment variables from ${envPath}`);
}

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid("development", "production", "test").default("development"),
  PORT: Joi.number().default(5050),
  MONGODB_URL: Joi.string().required(),
  JWT_ACCESS_SECRET: Joi.string().required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default("15m"),
  // Legacy/unused by token issuance (see auth.service.js, which now uses the
  // two platform-specific settings below) — kept in the schema so an
  // existing .env that still sets it does not fail validation.
  JWT_REFRESH_EXPIRES_DAYS: Joi.number().default(30),
  // Dashboard sessions last 24 hours by design (see JWT SESSION ARCHITECTURE
  // notes in auth.service.js) — short-lived on purpose, since a dashboard
  // account is high-privilege (admin/doctor).
  JWT_DASHBOARD_REFRESH_EXPIRES_HOURS: Joi.number().default(24),
  // Mobile sessions are persistent — the refresh token is rotated and its
  // expiry pushed forward on every silent refresh, so in practice a mobile
  // session never dies from time alone as long as the app is opened at
  // least once within this window.
  JWT_MOBILE_REFRESH_EXPIRES_DAYS: Joi.number().default(365),
  ADMIN_EMAIL: Joi.string().email().required(),
  ADMIN_PASSWORD: Joi.string().min(8).required(),
  STORAGE_PROVIDER: Joi.string().valid("local").default("local"),
  NOTIFICATION_PROVIDER: Joi.string().valid("noop").default("noop"),
  CORS_ORIGIN: Joi.string().default("http://localhost:5173"),
}).unknown(true);

const { value: env, error } = envSchema.validate(process.env);

if (error) {
  throw new Error(`Environment validation error: ${error.message}`);
}

if (env.NODE_ENV === "production" && env.ADMIN_PASSWORD === "Admin@12345") {
  throw new Error("Environment validation error: ADMIN_PASSWORD must not use the development default in production");
}

Object.assign(process.env, env);

module.exports = process.env;
