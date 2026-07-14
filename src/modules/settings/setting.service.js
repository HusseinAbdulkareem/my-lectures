const Setting = require("./setting.model");
const ApiError = require("../../utils/ApiError");
const { isAdmin } = require("../../utils/doctorScope");
const { PUBLIC_SETTING_KEYS } = require("./setting.constants");

// GET /settings is public (no token) so the mobile app can read feature
// flags/branding before login. It must only ever return the explicit public
// whitelist — never every key in the collection — so a future internal-only
// setting isn't accidentally world-readable just by existing in the DB.
const listSettings = () => Setting.find({ key: { $in: PUBLIC_SETTING_KEYS } });

const updateSetting = async (key, value, requester) => {
  if (!isAdmin(requester)) {
    throw ApiError.forbidden("Only administrators can update settings");
  }

  const setting = await Setting.findOneAndUpdate(
    { key },
    { value },
    { returnDocument: "after", runValidators: true }
  );

  if (!setting) {
    throw ApiError.notFound(`Setting "${key}" not found`);
  }

  return setting;
};

module.exports = { listSettings, updateSetting };
