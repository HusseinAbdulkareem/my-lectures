const ApiError = require("../utils/ApiError");

const errorHandler = (err, req, res, next) => {
  const isApiError = err instanceof ApiError;
  const isOperational = isApiError && err.isOperational;

  const statusCode = isApiError ? err.statusCode : err.statusCode || 500;
  // Non-operational errors (unexpected exceptions, not something a request
  // handler deliberately threw as an ApiError) may carry internal details
  // (driver/db error text, stack-adjacent info) in `message` — never send
  // that to the client, in any environment. Operational ApiErrors are
  // always safe: their message is one this codebase wrote on purpose.
  const message = isOperational ? err.message : "Internal Server Error";
  const errors = isOperational ? err.errors : [];

  if (!isOperational) {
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
