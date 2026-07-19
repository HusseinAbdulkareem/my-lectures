// Case-insensitive substring search across one or more fields. `fields` are
// flat Prisma scalar column names (e.g. "nameAr", "nameEn") — the
// pre-migration helper took dotted paths into embedded bilingual
// sub-documents ("name.ar"); now that bilingual fields are flat columns,
// callers pass the flat names directly.
const buildSearchQuery = (searchTerm, fields = []) => {
  if (!searchTerm || fields.length === 0) {
    return {};
  }

  return { OR: fields.map((field) => ({ [field]: { contains: String(searchTerm), mode: "insensitive" } })) };
};

module.exports = { buildSearchQuery };
