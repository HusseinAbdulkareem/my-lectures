const Joi = require("joi");

const { bilingualJoiSchema } = require("../../utils/bilingualField");
const { email, password } = require("../users/user.validation");
const { uuid: id } = require("../../utils/uuid");

const assignment = Joi.object({
  stage: id.required(),
  subject: id.required(),
});
const createName = Joi.alternatives().try(
  Joi.string().trim().min(1),
  bilingualJoiSchema(true)
);
const updateName = Joi.alternatives().try(
  Joi.string().trim().min(1),
  bilingualJoiSchema(false)
);

const create = {
  body: Joi.object({
    name: createName.required(),
    email,
    password,
    description: bilingualJoiSchema(false),
    assignments: Joi.array().items(assignment).min(1).required(),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

const update = {
  params: Joi.object({ id: id.required() }),
  body: Joi.object({
    name: updateName,
    email: email.optional(),
    password: Joi.forbidden().messages({
      "any.unknown": "Password cannot be changed through this endpoint",
    }),
    description: bilingualJoiSchema(false),
    assignments: Joi.array().items(assignment).min(1),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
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
    subject: id,
    stage: id,
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

module.exports = { create, update, getById, remove: getById, list };
