const { prisma } = require("../../config/prisma");
const { FEATURE_FLAG_MAP, VERSION_SETTING_KEYS, MAINTENANCE_SETTING_KEY } = require("./mobile.constants");

// Single query so the mobile app's one startup call stays cheap — everything
// below is derived in memory from this one findMany(), never N+1.
const getMobileConfig = async () => {
  const settings = await prisma.setting.findMany();

  const settingsMap = settings.reduce((acc, setting) => {
    acc[setting.key] = setting.value;
    return acc;
  }, {});

  const featureFlags = {};

  FEATURE_FLAG_MAP.forEach(({ key, settingKey }) => {
    featureFlags[key] = Boolean(settingsMap[settingKey]);
  });

  const availableFeatures = Object.keys(featureFlags).filter((key) => featureFlags[key]);

  return {
    version: {
      latest: settingsMap[VERSION_SETTING_KEYS.LATEST] || null,
      minimum: settingsMap[VERSION_SETTING_KEYS.MINIMUM] || null,
      forceUpdate: Boolean(settingsMap[VERSION_SETTING_KEYS.FORCE_UPDATE]),
    },
    maintenanceMode: Boolean(settingsMap[MAINTENANCE_SETTING_KEY]),
    featureFlags,
    availableFeatures,
    settings: settingsMap,
  };
};

module.exports = { getMobileConfig };
