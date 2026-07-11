const paginate = async (Model, { filter = {}, sort = {}, skip = 0, limit = 10, populate } = {}) => {
  let query = Model.find(filter).sort(sort).skip(skip).limit(limit);

  if (populate) {
    query = query.populate(populate);
  }

  const [results, totalResults] = await Promise.all([query, Model.countDocuments(filter)]);

  return { results, totalResults };
};

module.exports = { paginate };
