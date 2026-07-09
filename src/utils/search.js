const buildSearchQuery = (searchTerm, fields = []) => {
  if (!searchTerm || fields.length === 0) {
    return {};
  }

  const regex = new RegExp(searchTerm, "i");

  return { $or: fields.map((field) => ({ [field]: regex })) };
};

module.exports = { buildSearchQuery };
