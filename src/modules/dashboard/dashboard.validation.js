const Joi = require("joi");

const {
  MAX_RECENT_ACTIVITY_LIMIT,
  MAX_LATEST_RECORDS_LIMIT,
  MAX_SEARCH_LIMIT,
  MIN_SEARCH_LENGTH,
  SEARCH_TYPES,
  SEARCH_STATUS_VALUES,
} = require("./dashboard.constants");
const { uuid: id } = require("../../utils/uuid");

const typesQuery = Joi.string().custom((value, helpers) => {
  const tokens = value
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean);

  const invalid = tokens.filter((token) => !Object.values(SEARCH_TYPES).includes(token));

  if (invalid.length > 0) {
    return helpers.message(`Invalid type(s): ${invalid.join(", ")}`);
  }

  return tokens;
});

const overview = {
  query: Joi.object({
    recentActivityLimit: Joi.number().integer().min(1).max(MAX_RECENT_ACTIVITY_LIMIT),
    latestRecordsLimit: Joi.number().integer().min(1).max(MAX_LATEST_RECORDS_LIMIT),
  }),
};

const statistics = {
  query: Joi.object({}),
};

const recentActivity = {
  query: Joi.object({
    limit: Joi.number().integer().min(1).max(MAX_RECENT_ACTIVITY_LIMIT),
    dateFrom: Joi.date(),
    dateTo: Joi.date().min(Joi.ref("dateFrom")),
  }),
};

const reports = {
  query: Joi.object({
    stage: id,
    subject: id,
    doctor: id,
    dateFrom: Joi.date(),
    dateTo: Joi.date().min(Joi.ref("dateFrom")),
  }),
};

const search = {
  query: Joi.object({
    q: Joi.string().min(MIN_SEARCH_LENGTH).required(),
    limit: Joi.number().integer().min(1).max(MAX_SEARCH_LIMIT),
    types: typesQuery,
    status: Joi.string().valid(...SEARCH_STATUS_VALUES),
  }),
};

module.exports = { overview, statistics, recentActivity, reports, search };
