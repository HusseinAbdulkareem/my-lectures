const Joi = require("joi");

const { bilingualJoiSchema } = require("../../utils/bilingualField");
const { fileMetadataSchema } = require("../../utils/fileMetadata");
const { NOTIFICATION_TYPES, TARGET_AUDIENCE_TYPES } = require("./notification.constants");
const { uuid: id } = require("../../utils/uuid");

const targetAudienceSchema = Joi.object({
  type: Joi.string()
    .valid(...Object.values(TARGET_AUDIENCE_TYPES))
    .required(),
  stage: id.when("type", {
    is: TARGET_AUDIENCE_TYPES.SPECIFIC_STAGE,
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
    // Explicit null clears the field (validate.js/the update path forward
    // it as-is); an omitted key leaves the stored value untouched — these
    // three are the only fields Dashboard needs to be able to clear.
    image: fileMetadataSchema(false).allow(null),
    type: Joi.string().valid(...Object.values(NOTIFICATION_TYPES)),
    targetAudience: targetAudienceSchema,
    publishImmediately: Joi.boolean(),
    scheduledPublishDate: Joi.date().allow(null),
    expirationDate: Joi.date().allow(null),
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
