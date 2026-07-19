const bcrypt = require("bcrypt");

const { SALT_ROUNDS } = require("../modules/users/user.constants");

// Explicit hashing helpers, replacing the old model-level pre-save hook —
// Prisma has no document middleware, so every write path that sets a
// password must call hashPassword itself exactly once. Never hash an
// already-hashed value.
const hashPassword = (plainPassword) => bcrypt.hash(plainPassword, SALT_ROUNDS);

const verifyPassword = (plainPassword, passwordHash) => bcrypt.compare(plainPassword, passwordHash);

module.exports = { hashPassword, verifyPassword };
