const Joi = require("joi");

const { email, password } = require("../users/user.validation");
const { ACCOUNT_ROLES } = require("./administrativeAccount.constants");
const { uuid: id } = require("../../utils/uuid");

const assignment = Joi.object({
  stage: id.required(),
  subject: id.required(),
});

const create = {
  body: Joi.object({
    name: Joi.string().trim().min(1).required(),
    email,
    password,
    role: Joi.string()
      .valid(...ACCOUNT_ROLES)
      .required(),
    // Requiredness is role-dependent (mandatory for doctor, ignored for
    // admin) and enforced in the service, where the clearer distinction is
    // "missing" vs "not applicable to this role" rather than a Joi branch.
    assignments: Joi.array().items(assignment),
  }),
};

const update = {
  params: Joi.object({ id: id.required() }),
  body: Joi.object({
    name: Joi.string().trim().min(1),
    email: email.optional(),
    // Accepted so a client can resend the current role unchanged; the
    // service rejects only an actual admin<->doctor change with a 400.
    role: Joi.string().valid(...ACCOUNT_ROLES),
    assignments: Joi.array().items(assignment).min(1),
    isActive: Joi.boolean(),
  }).min(1),
};

const getById = {
  params: Joi.object({ id: id.required() }),
};

const list = {
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    sort: Joi.string(),
    search: Joi.string().allow(""),
    role: Joi.string().valid(...ACCOUNT_ROLES),
    isActive: Joi.boolean(),
  }),
};

module.exports = { create, update, getById, remove: getById, list };
