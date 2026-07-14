const User = require("./user.model");
const ApiError = require("../../utils/ApiError");

const getUserById = async (id) => {
  const user = await User.findById(id).populate("role");

  if (!user) {
    throw ApiError.notFound("User not found");
  }

  return user;
};

module.exports = { getUserById };
