const Joi = require("joi");

const bilingualField = (required = false) => ({
  ar: { type: String, required, trim: true },
  en: { type: String, required, trim: true },
});

const bilingualJoiSchema = (required = false) => {
  const field = required ? Joi.string().required() : Joi.string().allow("");

  return Joi.object({
    ar: field,
    en: field,
  });
};

module.exports = { bilingualField, bilingualJoiSchema };
