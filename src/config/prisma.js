const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
// User.password must never leak into a response by default. Prisma has no
// schema-level "select: false" field flag, so this global client-level omit
// reproduces an "excluded unless explicitly requested" behavior everywhere.
// Auth flows that need the actual hash (login/register/password-change)
// override per-query with `omit: { password: false }`.
const prisma = new PrismaClient({ adapter, omit: { user: { password: true } } });

const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log("Connected to PostgreSQL");
  } catch (err) {
    console.error("PostgreSQL connection error:", err);
    process.exit(1);
  }
};

module.exports = { prisma, connectDB };
