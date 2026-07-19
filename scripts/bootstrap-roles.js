// Production bootstrap: seeds the 3 default Roles (admin/doctor/student) and
// default application Settings. Not a demo-data seeder — creates no stages,
// subjects, doctors, students, lectures, quizzes, uploads, notifications, or
// subscriptions. Safe to run repeatedly (upserts by unique key every time).
require("../src/config/env");

const { prisma, connectDB } = require("../src/config/prisma");
const { DEFAULT_ROLES } = require("../src/modules/auth/role.constants");
const { DEFAULT_SETTINGS } = require("../src/modules/settings/setting.constants");

const run = async () => {
  await connectDB();

  for (const role of DEFAULT_ROLES) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { permissions: role.permissions },
      create: { name: role.name, permissions: role.permissions },
    });
  }
  console.log("Default roles seeded");

  for (const setting of DEFAULT_SETTINGS) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: { key: setting.key, value: setting.value, description: setting.description },
    });
  }
  console.log("Default settings seeded");

  await prisma.$disconnect();
  console.log("Bootstrap complete");
};

run().catch(async (error) => {
  console.error("Bootstrap failed:", error);
  await prisma.$disconnect().catch(() => {});
  process.exit(1);
});
