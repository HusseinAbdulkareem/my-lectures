const Joi = require("joi");

const fileMetadataSchema = (required = false) => {
  const schema = Joi.object({
    url: Joi.string().required(),
    provider: Joi.string().required(),
    key: Joi.string(),
    originalName: Joi.string(),
    mimeType: Joi.string(),
    size: Joi.number(),
    duration: Joi.number(),
  });

  return required ? schema.required() : schema.optional();
};

module.exports = { fileMetadataSchema };
