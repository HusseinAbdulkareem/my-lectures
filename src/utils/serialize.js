// Compatibility mapper: converts a raw Prisma record (or array of records)
// into the exact shape the pre-migration API used to produce, so Dashboard/
// Mobile need zero changes after the Postgres migration.
//
// A manifest describes, for one model:
//   - bilingual: base field names stored as `${base}Ar`/`${base}En` columns,
//     recombined into a nested `{ ar, en }` object (matches bilingualField()).
//   - relations: map of FK scalar column -> { key, manifest }. Mirrors the
//     original ref-field behavior: if the relation was `include`d (so the
//     nested object is present under `key`), it's recursively serialized in
//     place; if not included, the raw FK id is exposed directly under `key`
//     (never under the Prisma-style `xxxId` name) — exactly what an
//     unpopulated ref field looked like before this migration.
//
// Every model's manifest lives in serializeManifests.js so relations can
// reference each other without this file needing to know about every model.

const isPlainObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof Date);

const serialize = (record, manifest = {}) => {
  if (record === null || record === undefined) return record;
  if (Array.isArray(record)) return record.map((item) => serialize(item, manifest));
  if (!isPlainObject(record)) return record;

  const { bilingual = [], relations = {} } = manifest;
  const bilingualKeys = new Set();
  bilingual.forEach((base) => {
    bilingualKeys.add(`${base}Ar`);
    bilingualKeys.add(`${base}En`);
  });

  const relationByOwnKey = new Map(Object.entries(relations).map(([fk, def]) => [def.key, { fk, ...def }]));

  const result = {};

  bilingual.forEach((base) => {
    const hasAr = Object.prototype.hasOwnProperty.call(record, `${base}Ar`);
    const hasEn = Object.prototype.hasOwnProperty.call(record, `${base}En`);
    if (!hasAr && !hasEn) return;
    result[base] = { ar: record[`${base}Ar`] ?? null, en: record[`${base}En`] ?? null };
  });

  Object.entries(record).forEach(([key, value]) => {
    if (bilingualKeys.has(key)) return;

    if (key === "id") {
      result._id = value;
      return;
    }

    const relationDef = relations[key];
    if (relationDef) {
      // Raw FK scalar column (e.g. "stageId"). If the relation was
      // include()d, the nested object arrives separately under its own key
      // (handled by the relationByOwnKey branch below) and this scalar is
      // dropped entirely. If not included, expose the raw id under the
      // relation's own key, matching an unpopulated ref field before this
      // migration.
      if (!Object.prototype.hasOwnProperty.call(record, relationDef.key)) {
        result[relationDef.key] = value;
      }
      return;
    }

    const ownRelation = relationByOwnKey.get(key);
    if (ownRelation) {
      result[key] = serialize(value, ownRelation.manifest);
      return;
    }

    if (Array.isArray(value)) {
      result[key] = value.map((item) => (isPlainObject(item) ? serialize(item, manifest.nested?.[key]) : item));
      return;
    }

    result[key] = value;
  });

  return result;
};

module.exports = { serialize };
