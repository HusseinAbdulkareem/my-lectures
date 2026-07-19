const Joi = require("joi");

// Replaces the old 24-char hex id validator (`Joi.string().hex().length(24)`)
// used for every `:id` route param and body-level id reference, now that
// primary keys are Postgres/Prisma UUIDs.
const uuid = Joi.string().uuid({ version: "uuidv4" });

module.exports = { uuid };
