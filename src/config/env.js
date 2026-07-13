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
  JWT_REFRESH_EXPIRES_DAYS: Joi.number().default(30),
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
