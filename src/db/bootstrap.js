require("dotenv").config();
const { execSync } = require("child_process");

function run(cmd) {
  execSync(cmd, { stdio: "inherit", shell: true });
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("Missing DATABASE_URL in .env (required for Prisma/PostgreSQL).");
  }

  // Creates/updates schema based on prisma/schema.prisma.
  run("npx prisma db push");

  // Seeds initial business catalog (services + masters).
  run("npx prisma db seed");
}

main().catch((e) => {
  console.error("DB bootstrap failed:", e);
  process.exit(1);
});

