const Joi = require("joi");

const id = Joi.string().hex().length(24);

const getById = {
  params: Joi.object({ id: id.required() }),
};

const list = {
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    sort: Joi.string(),
    category: Joi.string(),
    provider: Joi.string(),
  }),
};

module.exports = { getById, remove: getById, list };
