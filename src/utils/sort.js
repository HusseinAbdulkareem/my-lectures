const ApiError = require("./ApiError");

// Public API compatibility: the pre-migration API exposed embedded
// bilingual sub-document paths ("name.ar") as sortable field names.
// Prisma's flat bilingual columns are named "nameAr"/"nameEn" etc., so a
// client-supplied dotted path is translated here before validation —
// mobile/dashboard callers never need to change what they send.
const BILINGUAL_SORT_ALIASES = {
  "name.ar": "nameAr",
  "name.en": "nameEn",
  "title.ar": "titleAr",
  "title.en": "titleEn",
  "description.ar": "descriptionAr",
  "description.en": "descriptionEn",
  "body.ar": "bodyAr",
  "body.en": "bodyEn",
  "text.ar": "textAr",
  "text.en": "textEn",
  "explanation.ar": "explanationAr",
  "explanation.en": "explanationEn",
};

// Parses a comma-separated sort string like "-createdAt,name.ar" into
// Prisma's `orderBy` array form: [{ createdAt: "desc" }, { nameAr: "asc" }].
//
// `allowedFields`, when provided, is the exact set of Prisma columns this
// model may be sorted by (checked AFTER alias translation) — any other
// field (typo, renamed column, unrelated field) is rejected with a clean
// 400 here instead of reaching Prisma and crashing with a 500.
const buildSortQuery = (sortParam, defaultSort = "-createdAt", allowedFields = null) => {
  const sortStr = sortParam || defaultSort;

  return sortStr
    .split(",")
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      const desc = token.startsWith("-");
      const rawField = desc ? token.slice(1) : token;
      const field = BILINGUAL_SORT_ALIASES[rawField] || rawField;

      if (allowedFields && !allowedFields.includes(field)) {
        throw ApiError.badRequest(`Invalid sort field: "${rawField}"`);
      }

      return { [field]: desc ? "desc" : "asc" };
    });
};

module.exports = { buildSortQuery, BILINGUAL_SORT_ALIASES };
