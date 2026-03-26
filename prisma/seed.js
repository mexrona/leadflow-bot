const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  // Business catalog seed for MVP.
  // В дальнейшем можно заменить seed на загрузку из Google Sheets/админки.
  const masters = [
    { id: "m1", name: "Анна", skill: "Web разработка", active: true },
    { id: "m2", name: "Илья", skill: "Дизайн", active: true },
    { id: "m3", name: "Мария", skill: "Маркетинг", active: true },
  ];

  for (const m of masters) {
    await prisma.master.upsert({
      where: { masterId: m.id },
      update: { name: m.name, skill: m.skill, active: m.active },
      create: { masterId: m.id, name: m.name, skill: m.skill, active: m.active },
    });
  }

  const services = [
    {
      code: "web_dev",
      title: "Web разработка",
      description: "Сайты, лендинги, веб-приложения",
      qualifiers: [
        "Нужен сайт с нуля или доработка существующего?",
        "Есть ли референсы и техническое задание?",
      ],
      defaultMasterId: "m1",
      active: true,
    },
    {
      code: "design",
      title: "Дизайн",
      description: "UI/UX, фирменный стиль, презентации",
      qualifiers: [
        "Какой тип дизайна нужен в первую очередь?",
        "Есть ли брендбук или текущие макеты?",
      ],
      defaultMasterId: "m2",
      active: true,
    },
    {
      code: "marketing",
      title: "Маркетинг",
      description: "Реклама, стратегия, лидогенерация",
      qualifiers: [
        "Какие каналы продвижения уже используете?",
        "Какая ключевая цель кампании?",
      ],
      defaultMasterId: "m3",
      active: true,
    },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { serviceCode: s.code },
      update: {
        title: s.title,
        description: s.description,
        qualifiersJson: s.qualifiers,
        active: s.active,
        defaultMasterId: s.defaultMasterId,
      },
      create: {
        serviceCode: s.code,
        title: s.title,
        description: s.description,
        qualifiersJson: s.qualifiers,
        active: s.active,
        defaultMasterId: s.defaultMasterId,
      },
    });
  }
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

