const prisma = require("../db/prismaClient");

async function listServices({ activeOnly = true } = {}) {
  return prisma.service.findMany({
    where: activeOnly ? { active: true } : undefined,
    select: {
      serviceCode: true,
      title: true,
      description: true,
      qualifiersJson: true,
      defaultMasterId: true,
      active: true,
    },
    orderBy: { title: "asc" },
  });
}

async function listMasters({ activeOnly = true } = {}) {
  return prisma.master.findMany({
    where: activeOnly ? { active: true } : undefined,
    select: { masterId: true, name: true, skill: true, active: true },
    orderBy: { name: "asc" },
  });
}

async function loadCatalogCache() {
  const [services, masters] = await Promise.all([listServices(), listMasters()]);

  const servicesByCode = Object.fromEntries(services.map((s) => [s.serviceCode, s]));
  const mastersById = Object.fromEntries(masters.map((m) => [m.masterId, m]));

  return { services, masters, servicesByCode, mastersById };
}

module.exports = {
  listServices,
  listMasters,
  loadCatalogCache,
};

