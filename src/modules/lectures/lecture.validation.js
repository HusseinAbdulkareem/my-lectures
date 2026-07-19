const Joi = require("joi");

const { bilingualJoiSchema } = require("../../utils/bilingualField");
const { fileMetadataSchema } = require("../../utils/fileMetadata");
const { uuid: id } = require("../../utils/uuid");

const create = {
  body: Joi.object({
    title: bilingualJoiSchema(true).required(),
    description: bilingualJoiSchema(false),
    assignmentId: id.required(),
    stage: Joi.any().strip(),
    subject: Joi.any().strip(),
    doctor: Joi.any().strip(),
    order: Joi.number().integer(),
    thumbnail: fileMetadataSchema(false),
    video: fileMetadataSchema(false),
    pdf: fileMetadataSchema(false),
    attachments: Joi.array().items(fileMetadataSchema(true)),
    estimatedDuration: Joi.number(),
    isFree: Joi.boolean(),
    isPremium: Joi.boolean(),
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
    assignmentId: id,
    stage: Joi.any().strip(),
    subject: Joi.any().strip(),
    doctor: Joi.any().strip(),
    order: Joi.number().integer(),
    thumbnail: fileMetadataSchema(false),
    video: fileMetadataSchema(false),
    pdf: fileMetadataSchema(false),
    attachments: Joi.array().items(fileMetadataSchema(true)),
    estimatedDuration: Joi.number(),
    isFree: Joi.boolean(),
    isPremium: Joi.boolean(),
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
    doctor: id,
    assignmentId: id,
    isFree: Joi.boolean(),
    isPremium: Joi.boolean(),
    isPublished: Joi.boolean(),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

module.exports = { create, update, getById, remove: getById, list };
