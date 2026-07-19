const Joi = require("joi");

const { TEACHING_CATEGORIES, SYSTEM_CATEGORY_VALUES } = require("./upload.constants");
const { uuid: id } = require("../../utils/uuid");

// `category` stays optional: every existing caller (e.g. lecture uploads)
// sends none and gets the file-type auto-detected exactly as before.
// `assignmentId` stays optional at this layer too — whether it's required
// depends on the resolved category, which the service decides.
const create = {
  body: Joi.object({
    category: Joi.string().valid(...TEACHING_CATEGORIES, ...SYSTEM_CATEGORY_VALUES),
    assignmentId: id,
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
    category: Joi.string(),
    provider: Joi.string(),
    assignmentId: id,
  }),
};

module.exports = { create, getById, remove: getById, list };
