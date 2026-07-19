// Replaces the previous document-store TTL index on RefreshToken.expiresAt
// — Postgres has no equivalent automatic expiry, so expired rows must be
// deleted explicitly. login/refresh/logout already only ever query
// non-expired, non-revoked tokens, so a stale row is inert immediately and
// there is no correctness dependency on how often this runs — it exists
// purely so the table doesn't grow forever.
//
// Run on a schedule, e.g. via crontab:
//   0 3 * * * cd /path/to/backend && node scripts/cleanup-expired-refresh-tokens.js >> /var/log/my-lectures/refresh-token-cleanup.log 2>&1
require("../src/config/env");

const { prisma, connectDB } = require("../src/config/prisma");

const run = async () => {
  await connectDB();

  const { count } = await prisma.refreshToken.deleteMany({
    where: { expiresAt: { lt: new Date() } },
  });

  console.log(`Deleted ${count} expired refresh token(s).`);

  await prisma.$disconnect();
};

run().catch(async (error) => {
  console.error("Refresh token cleanup failed:", error);
  await prisma.$disconnect().catch(() => {});
  process.exit(1);
});
