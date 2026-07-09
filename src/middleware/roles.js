const ApiError = require("../utils/ApiError");

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }

    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return next(ApiError.forbidden("You do not have access to this resource"));
    }

    next();
  };
};

const can = (...requiredPermissions) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }

    const hasPermission = requiredPermissions.every((permission) =>
      req.user.permissions.includes(permission)
    );

    if (!hasPermission) {
      return next(ApiError.forbidden("You do not have permission to perform this action"));
    }

    next();
  };
};

module.exports = { authorize, can };
