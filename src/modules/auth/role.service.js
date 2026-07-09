const Role = require("./role.model");
const ApiError = require("../../utils/ApiError");

const getRoleByName = async (name) => {
  const role = await Role.findOne({ name });

  if (!role) {
    throw ApiError.notFound(`Role "${name}" not found`);
  }

  return role;
};

const listRoles = () => Role.find();

module.exports = { getRoleByName, listRoles };
