const Joi = require("joi");

const ApiError = require("../utils/ApiError");

const validate = (schema) => (req, res, next) => {
  const validKeys = ["params", "query", "body"].filter((key) => schema[key]);

  const object = validKeys.reduce((acc, key) => {
    acc[key] = req[key];
    return acc;
  }, {});

  const combinedSchema = Joi.object(
    validKeys.reduce((acc, key) => {
      acc[key] = schema[key];
      return acc;
    }, {})
  );

  const { value, error } = combinedSchema
    .prefs({ errors: { label: "key" }, abortEarly: false })
    .validate(object);

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return next(ApiError.badRequest("Validation error", errors));
  }

  // req.query is a getter-only accessor in Express 5, so it can't be reassigned
  // via Object.assign(req, value) — mutate each namespace's object in place instead.
  validKeys.forEach((key) => {
    Object.assign(req[key], value[key]);
  });

  next();
};

module.exports = validate;
