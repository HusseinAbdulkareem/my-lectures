const { DEFAULT_PAGINATION } = require("./constants");

const getPaginationParams = (query = {}) => {
  const page = Math.max(parseInt(query.page, 10) || DEFAULT_PAGINATION.PAGE, 1);
  const limit = Math.min(
    Math.max(parseInt(query.limit, 10) || DEFAULT_PAGINATION.LIMIT, 1),
    DEFAULT_PAGINATION.MAX_LIMIT
  );
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

const buildPaginationMeta = (page, limit, totalResults) => {
  return {
    page,
    limit,
    totalResults,
    totalPages: totalResults > 0 ? Math.ceil(totalResults / limit) : 0,
  };
};

module.exports = { getPaginationParams, buildPaginationMeta };
