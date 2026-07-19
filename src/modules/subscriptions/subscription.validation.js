const Joi = require("joi");

const { bilingualJoiSchema } = require("../../utils/bilingualField");
const { fileMetadataSchema } = require("../../utils/fileMetadata");
const { uuid: id } = require("../../utils/uuid");

const create = {
  body: Joi.object({
    name: bilingualJoiSchema(true).required(),
    description: bilingualJoiSchema(false),
    price: Joi.number().min(0).required(),
    currency: Joi.string().length(3).uppercase(),
    durationInDays: Joi.number().integer().positive().required(),
    displayOrder: Joi.number().integer(),
    color: Joi.string(),
    badge: Joi.string(),
    image: fileMetadataSchema(false),
    features: Joi.array().items(bilingualJoiSchema(true).required()),
    isRecommended: Joi.boolean(),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

const update = {
  params: Joi.object({ id: id.required() }),
  body: Joi.object({
    name: bilingualJoiSchema(false),
    description: bilingualJoiSchema(false),
    price: Joi.number().min(0),
    currency: Joi.string().length(3).uppercase(),
    durationInDays: Joi.number().integer().positive(),
    displayOrder: Joi.number().integer(),
    // Explicit null clears the field; an omitted key leaves the stored
    // value untouched — these three are the only fields Dashboard needs to
    // be able to clear.
    color: Joi.string().allow(null),
    badge: Joi.string().allow(null),
    image: fileMetadataSchema(false).allow(null),
    features: Joi.array().items(bilingualJoiSchema(true).required()),
    isRecommended: Joi.boolean(),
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
    isRecommended: Joi.boolean(),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

module.exports = { create, update, getById, remove: getById, list };
