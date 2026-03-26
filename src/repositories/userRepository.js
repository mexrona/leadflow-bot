const prisma = require("../db/prismaClient");

async function getOrCreateByTelegramUserId(telegramUserId, username) {
  return prisma.user.upsert({
    where: { telegramUserId: String(telegramUserId) },
    update: { username: username || "" },
    create: {
      telegramUserId: String(telegramUserId),
      username: username || "",
      name: null,
      contact: null,
    },
  });
}

async function updateNameAndContact(userId, { name, contact }) {
  const data = {};
  if (typeof name !== "undefined") data.name = name;
  if (typeof contact !== "undefined") data.contact = contact;
  if (!Object.keys(data).length) return null;

  return prisma.user.update({
    where: { userId },
    data,
  });
}

module.exports = {
  getOrCreateByTelegramUserId,
  updateNameAndContact,
};

