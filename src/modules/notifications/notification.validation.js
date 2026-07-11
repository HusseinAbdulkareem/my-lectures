const Joi = require("joi");

const { bilingualJoiSchema } = require("../../utils/bilingualField");
const { fileMetadataSchema } = require("../../utils/fileMetadata");
const { NOTIFICATION_TYPES, TARGET_AUDIENCE_TYPES } = require("./notification.constants");

const id = Joi.string().hex().length(24);

const targetAudienceSchema = Joi.object({
  type: Joi.string()
    .valid(...Object.values(TARGET_AUDIENCE_TYPES))
    .required(),
  stage: id.when("type", {
    is: TARGET_AUDIENCE_TYPES.SPECIFIC_STAGE,
    then: Joi.required(),
    otherwise: Joi.forbidden(),
  }),
  subscription: id.when("type", {
    is: TARGET_AUDIENCE_TYPES.SPECIFIC_SUBSCRIPTION,
    then: Joi.required(),
    otherwise: Joi.forbidden(),
  }),
  users: Joi.array()
    .items(id)
    .when("type", {
      is: TARGET_AUDIENCE_TYPES.SPECIFIC_USERS,
      then: Joi.array().min(1).required(),
      otherwise: Joi.forbidden(),
    }),
});

const create = {
  body: Joi.object({
    title: bilingualJoiSchema(true).required(),
    body: bilingualJoiSchema(true).required(),
    image: fileMetadataSchema(false),
    type: Joi.string().valid(...Object.values(NOTIFICATION_TYPES)),
    targetAudience: targetAudienceSchema.required(),
    publishImmediately: Joi.boolean(),
    scheduledPublishDate: Joi.date().when("publishImmediately", {
      is: false,
      then: Joi.required(),
    }),
    expirationDate: Joi.date(),
    isPublished: Joi.boolean(),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

const update = {
  params: Joi.object({ id: id.required() }),
  body: Joi.object({
    title: bilingualJoiSchema(false),
    body: bilingualJoiSchema(false),
    image: fileMetadataSchema(false),
    type: Joi.string().valid(...Object.values(NOTIFICATION_TYPES)),
    targetAudience: targetAudienceSchema,
    publishImmediately: Joi.boolean(),
    scheduledPublishDate: Joi.date(),
    expirationDate: Joi.date(),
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
    type: Joi.string().valid(...Object.values(NOTIFICATION_TYPES)),
    isPublished: Joi.boolean(),
    isActive: Joi.boolean(),
    isVisible: Joi.boolean(),
  }),
};

module.exports = { create, update, getById, remove: getById, list };
