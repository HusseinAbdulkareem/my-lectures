const Joi = require("joi");

const updateSetting = {
  params: Joi.object({
    key: Joi.string().required(),
  }),
  body: Joi.object({
    value: Joi.any().required(),
  }),
};

module.exports = { updateSetting };
