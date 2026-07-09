const Joi = require("joi");

const { email, password } = require("../users/user.validation");

const register = {
  body: Joi.object({
    name: Joi.string().required(),
    email,
    password,
  }),
};

const login = {
  body: Joi.object({
    email,
    password: Joi.string().required(),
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
