const jwt = require("jsonwebtoken");

const { prisma } = require("../config/prisma");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

const sessionVersionField = (platform) =>
  platform === "dashboard" ? "dashboardSessionVersion" : "mobileSessionVersion";

// Re-checks live account state on every request — not just the access
// token's signature/expiry — so a disabled/deleted account, or a dashboard
// logout/password-change, takes effect immediately instead of waiting up to
// JWT_ACCESS_EXPIRES_IN. `reason` distinguishes an outright invalid/expired
// token or disabled/deleted account ("invalid") from a token whose embedded
// session version no longer matches the account's current one ("session_expired"
// — logged out elsewhere, or a mobile device replaced by a newer login).
const resolveRequester = async (token) => {
  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  } catch (err) {
    return { requester: null, reason: "invalid" };
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { isActive: true, dashboardSessionVersion: true, mobileSessionVersion: true },
  });

  if (!user || !user.isActive) {
    return { requester: null, reason: "invalid" };
  }

  const currentVersion = user[sessionVersionField(payload.platform)];

  if (payload.sv !== currentVersion) {
    return { requester: null, reason: "session_expired" };
  }

  return {
    requester: {
      id: payload.sub,
      role: payload.role,
      permissions: payload.permissions || [],
    },
    reason: null,
  };
};

const authenticate = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw ApiError.unauthorized("Authentication token missing");
  }

  const token = authHeader.split(" ")[1];
  const { requester, reason } = await resolveRequester(token);

  if (!requester) {
    throw ApiError.unauthorized(reason === "session_expired" ? "Session expired" : "Invalid or expired token");
  }

  req.user = requester;
  next();
});

// Same checks as `authenticate`, but never rejects: a missing, invalid, or
// stale-session token simply leaves req.user unset (anonymous). Used by
// public endpoints (e.g. GET /stages for the pre-registration mobile flow)
// that still want to recognize an authenticated admin/doctor/student when
// present.
const optionalAuthenticate = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1];
    const { requester } = await resolveRequester(token);

    if (requester) {
      req.user = requester;
    }
  }

  next();
});

authenticate.optional = optionalAuthenticate;

module.exports = authenticate;
