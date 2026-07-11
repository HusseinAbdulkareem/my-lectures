const Joi = require("joi");

const { bilingualJoiSchema } = require("../../utils/bilingualField");

const id = Joi.string().hex().length(24);

const create = {
  body: Joi.object({
    name: bilingualJoiSchema(true).required(),
    description: bilingualJoiSchema(false),
    subjects: Joi.array().items(id),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

const update = {
  params: Joi.object({ id: id.required() }),
  body: Joi.object({
    name: bilingualJoiSchema(false),
    description: bilingualJoiSchema(false),
    subjects: Joi.array().items(id),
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
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

module.exports = { create, update, getById, remove: getById, list };
