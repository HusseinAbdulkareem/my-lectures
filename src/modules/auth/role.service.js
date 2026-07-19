const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { serialize } = require("../../utils/serialize");
const { ROLE_MANIFEST } = require("../../utils/serializeManifests");

const getRoleByName = async (name) => {
  const role = await prisma.role.findUnique({ where: { name } });

  if (!role) {
    throw ApiError.notFound(`Role "${name}" not found`);
  }

  return serialize(role, ROLE_MANIFEST);
};

const listRoles = async () => {
  const roles = await prisma.role.findMany();
  return serialize(roles, ROLE_MANIFEST);
};

module.exports = { getRoleByName, listRoles };
