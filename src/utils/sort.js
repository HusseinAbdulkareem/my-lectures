const buildSortQuery = (sortParam, defaultSort = "-createdAt") => {
  const sortStr = sortParam || defaultSort;

  return sortStr
    .split(",")
    .map((field) => field.trim())
    .filter(Boolean)
    .reduce((acc, field) => {
      if (field.startsWith("-")) {
        acc[field.slice(1)] = -1;
      } else {
        acc[field] = 1;
      }
      return acc;
    }, {});
};

module.exports = { buildSortQuery };
