const Setting = require("./setting.model");
const ApiError = require("../../utils/ApiError");

const listSettings = () => Setting.find();

const updateSetting = async (key, value) => {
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
