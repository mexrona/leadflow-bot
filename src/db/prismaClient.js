const { PrismaClient } = require("@prisma/client");

// Prisma Client должен быть singleton, чтобы не плодить подключения при hot-reload.
const prisma = new PrismaClient();

module.exports = prisma;

