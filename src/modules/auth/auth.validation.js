const Joi = require("joi");

const { email, password } = require("../users/user.validation");
const { uuid } = require("../../utils/uuid");
const { PLATFORMS } = require("./auth.constants");

const register = {
  body: Joi.object({
    name: Joi.string().required(),
    email,
    password,
    stageId: uuid.required(),
    // Registration is mobile-only by business rule (see auth.service.js), so
    // "platform" is accepted but ignored rather than required — it's here
    // only so the mobile app can send the same body shape it uses for login
    // without tripping validation. deviceId is genuinely used, for the same
    // per-device refresh-token tracking as login.
    platform: Joi.string().valid(PLATFORMS.MOBILE),
    deviceId: Joi.string().max(200),
  }),
};

const login = {
  body: Joi.object({
    email,
    password: Joi.string().required(),
    // Defaults to "dashboard" so an existing caller that doesn't send this
    // field yet (e.g. Dashboard, until it's updated) keeps working exactly
    // as before — it just gets a 24h dashboard-style session rather than
    // silently landing on the persistent mobile behavior.
    platform: Joi.string()
      .valid(...Object.values(PLATFORMS))
      .default(PLATFORMS.DASHBOARD),
    deviceId: Joi.string().max(200),
  }),
};

const refresh = {
  body: Joi.object({
    refreshToken: Joi.string().required(),
  }),
};

const logout = {
  body: Joi.object({
    refreshToken: Joi.string().required(),
  }),
};

module.exports = { register, login, refresh, logout };
