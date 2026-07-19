const Joi = require("joi");

const { bilingualJoiSchema } = require("../../utils/bilingualField");
const { fileMetadataSchema } = require("../../utils/fileMetadata");
const { uuid: id } = require("../../utils/uuid");

const answerSchema = Joi.object({
  text: bilingualJoiSchema(true).required(),
  isCorrect: Joi.boolean().default(false),
  order: Joi.number().integer(),
});

const answersSchema = Joi.array()
  .items(answerSchema)
  .min(2)
  .custom((value, helpers) => {
    if (!value.some((answer) => answer.isCorrect)) {
      return helpers.message("At least one answer must be marked as correct");
    }

    return value;
  });

const create = {
  body: Joi.object({
    quiz: id.required(),
    text: bilingualJoiSchema(true).required(),
    explanation: bilingualJoiSchema(false),
    marks: Joi.number().positive().required(),
    order: Joi.number().integer(),
    image: fileMetadataSchema(false),
    answers: answersSchema.required(),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

const update = {
  params: Joi.object({ id: id.required() }),
  body: Joi.object({
    text: bilingualJoiSchema(false),
    explanation: bilingualJoiSchema(false),
    marks: Joi.number().positive(),
    order: Joi.number().integer(),
    image: fileMetadataSchema(false),
    answers: answersSchema,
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
    quiz: id,
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

module.exports = { create, update, getById, remove: getById, list };
