const Joi = require("joi");

const { uuid: id } = require("../../utils/uuid");

const start = {
  body: Joi.object({
    quiz: id.required(),
  }),
};

const submit = {
  params: Joi.object({ id: id.required() }),
  body: Joi.object({
    answers: Joi.array()
      .items(
        Joi.object({
          question: id.required(),
          selectedAnswer: id.allow(null),
        })
      )
      .required(),
  }),
};

const getById = {
  params: Joi.object({ id: id.required() }),
};

const list = {
  query: Joi.object({
    page: Joi.number().integer().min(1),
    limit: Joi.number().integer().min(1).max(100),
    sort: Joi.string(),
    quiz: id,
    student: id,
    passed: Joi.boolean(),
  }),
};

module.exports = { start, submit, getById, list };
