// `model` is a Prisma model delegate (e.g. `prisma.student`). Runs the page
// fetch and the total count in parallel, matching the pre-migration
// `paginate()` helper's shape exactly — same two-key
// `{ results, totalResults }` return value.
const paginate = async (model, { where = {}, orderBy = [], skip = 0, take = 10, include } = {}) => {
  const [results, totalResults] = await Promise.all([
    model.findMany({ where, orderBy, skip, take, ...(include ? { include } : {}) }),
    model.count({ where }),
  ]);

  return { results, totalResults };
};

module.exports = { paginate };
