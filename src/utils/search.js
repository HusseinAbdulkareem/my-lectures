const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildSearchQuery = (searchTerm, fields = []) => {
  if (!searchTerm || fields.length === 0) {
    return {};
  }

  const regex = new RegExp(escapeRegex(String(searchTerm)), "i");

  return { $or: fields.map((field) => ({ [field]: regex })) };
};

module.exports = { escapeRegex, buildSearchQuery };
