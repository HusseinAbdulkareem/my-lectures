// Converts an { ar, en } value (or a plain string, treated as both ar/en —
// matching the pre-migration ad-hoc string normalization) into flat
// `${base}Ar`/`${base}En` Prisma columns.
const normalizeBilingual = (value) => (typeof value === "string" ? { ar: value, en: value } : value);

const toBilingualColumns = (base, value) => {
  const normalized = normalizeBilingual(value);
  return { [`${base}Ar`]: normalized.ar, [`${base}En`]: normalized.en };
};

module.exports = { normalizeBilingual, toBilingualColumns };
