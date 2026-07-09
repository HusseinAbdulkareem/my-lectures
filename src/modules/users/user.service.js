const User = require("./user.model");
const ApiError = require("../../utils/ApiError");

const getUserById = async (id) => {
  const user = await User.findById(id).populate("role");

  if (!user) {
    throw ApiError.notFound("User not found");
  }

  return user;
};

const getUserByEmail = async (email, withPassword = false) => {
  const query = User.findOne({ email });

  if (withPassword) {
    query.select("+password");
  }

  return query.populate("role");
};

module.exports = { getUserById, getUserByEmail };
