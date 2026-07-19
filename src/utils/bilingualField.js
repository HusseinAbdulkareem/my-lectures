const Joi = require("joi");

const bilingualJoiSchema = (required = false) => {
  const field = required ? Joi.string().required() : Joi.string().allow("");

  return Joi.object({
    ar: field,
    en: field,
  });
};

module.exports = { bilingualJoiSchema };
