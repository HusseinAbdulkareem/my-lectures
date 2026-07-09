const ApiError = require("../utils/ApiError");

const errorHandler = (err, req, res, next) => {
  const isApiError = err instanceof ApiError;

  const statusCode = isApiError ? err.statusCode : err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  const errors = isApiError ? err.errors : [];

  if (!isApiError || !err.isOperational) {
    console.error(err);
  }

  const body = {
    success: false,
    statusCode,
    message,
    errors,
  };

  if (process.env.NODE_ENV !== "production") {
    body.stack = err.stack;
  }

  return res.status(statusCode).json(body);
};

module.exports = errorHandler;
