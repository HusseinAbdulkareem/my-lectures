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

// Same JWT verification as `authenticate`, but never rejects: a missing or
// invalid token simply leaves req.user unset (anonymous). Used by public
// endpoints (e.g. GET /stages for the pre-registration mobile flow) that
// still want to recognize an authenticated admin/doctor/student when present.
const optionalAuthenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next();
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    req.user = {
      id: payload.sub,
      role: payload.role,
      permissions: payload.permissions || [],
    };
  } catch (err) {
    // Invalid/expired token on an optional-auth route: proceed as anonymous.
  }

  next();
};

authenticate.optional = optionalAuthenticate;

module.exports = authenticate;
