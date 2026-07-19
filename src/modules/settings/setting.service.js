const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { isAdmin } = require("../../utils/doctorScope");
const { serialize } = require("../../utils/serialize");
const { SETTING_MANIFEST } = require("../../utils/serializeManifests");
const { PUBLIC_SETTING_KEYS } = require("./setting.constants");

// GET /settings is public (no token) so the mobile app can read feature
// flags/branding before login. It must only ever return the explicit public
// whitelist — never every key in the collection — so a future internal-only
// setting isn't accidentally world-readable just by existing in the DB.
const listSettings = async () => {
  const settings = await prisma.setting.findMany({ where: { key: { in: PUBLIC_SETTING_KEYS } } });
  return serialize(settings, SETTING_MANIFEST);
};

const updateSetting = async (key, value, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can update settings");
  }

  try {
    const setting = await prisma.setting.update({ where: { key }, data: { value } });
    return serialize(setting, SETTING_MANIFEST);
  } catch (error) {
    if (error?.code === "P2025") {
      throw ApiError.notFound(`Setting "${key}" not found`);
    }
    throw error;
  }
};

module.exports = { listSettings, updateSetting };
