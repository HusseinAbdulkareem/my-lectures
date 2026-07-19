const { prisma } = require("../../config/prisma");
const ApiError = require("../../utils/ApiError");
const { serialize } = require("../../utils/serialize");
const { USER_MANIFEST } = require("../../utils/serializeManifests");

const getUserById = async (id) => {
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });

  if (!user) {
    throw ApiError.notFound("User not found");
  }

  return serialize(user, USER_MANIFEST);
};

module.exports = { getUserById };
