const jwt = require("jsonwebtoken");

const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

const authenticate = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw ApiError.unauthorized("Authentication token missing");
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    req.user = {
      id: payload.sub,
      role: payload.role,
      permissions: payload.permissions || [],
    };

    next();
  } catch (err) {
    throw ApiError.unauthorized("Invalid or expired token");
  }
});

module.exports = authenticate;
