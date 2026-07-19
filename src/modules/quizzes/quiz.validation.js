const Joi = require("joi");

const { bilingualJoiSchema } = require("../../utils/bilingualField");
const { uuid: id } = require("../../utils/uuid");

const create = {
  body: Joi.object({
    title: bilingualJoiSchema(true).required(),
    description: bilingualJoiSchema(false),
    stage: Joi.any().strip(),
    subject: Joi.any().strip(),
    doctor: Joi.any().strip(),
    lecture: id.required(),
    duration: Joi.number().positive().required(),
    passingScore: Joi.number().min(0).max(100).required(),
    totalMarks: Joi.number().min(0),
    maxAttempts: Joi.number().integer().positive(),
    randomizeQuestions: Joi.boolean(),
    randomizeAnswers: Joi.boolean(),
    showResultImmediately: Joi.boolean(),
    showCorrectAnswers: Joi.boolean(),
    startDate: Joi.date(),
    endDate: Joi.date().min(Joi.ref("startDate")),
    order: Joi.number().integer(),
    isPublished: Joi.boolean(),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

const update = {
  params: Joi.object({ id: id.required() }),
  body: Joi.object({
    title: bilingualJoiSchema(false),
    description: bilingualJoiSchema(false),
    stage: Joi.any().strip(),
    subject: Joi.any().strip(),
    doctor: Joi.any().strip(),
    lecture: id,
    duration: Joi.number().positive(),
    passingScore: Joi.number().min(0).max(100),
    totalMarks: Joi.number().min(0),
    maxAttempts: Joi.number().integer().positive(),
    randomizeQuestions: Joi.boolean(),
    randomizeAnswers: Joi.boolean(),
    showResultImmediately: Joi.boolean(),
    showCorrectAnswers: Joi.boolean(),
    // Explicit null clears the stored date; an omitted key leaves it
    // untouched. Ordering (endDate >= startDate) is re-checked in the
    // service against the final merged state, since Joi only ever sees
    // this one PATCH payload, not the existing document.
    startDate: Joi.date().allow(null),
    endDate: Joi.date().allow(null),
    order: Joi.number().integer(),
    isPublished: Joi.boolean(),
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
    stage: id,
    subject: id,
    lecture: id,
    doctor: id,
    isPublished: Joi.boolean(),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

module.exports = { create, update, getById, remove: getById, list };
