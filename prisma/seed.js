const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const SALT_ROUNDS = 12;
const DEMO_PASSWORD = "Passw0rd:1";

const demoUsers = [
  { email: "admin.demo@example.com", name: "Admin Demo", role: "ADMIN" },
  { email: "member.demo@example.com", name: "Member Demo", role: "MEMBER" },
  { email: "viewer.demo@example.com", name: "Viewer Demo", role: "VIEWER" },
];

async function main() {
  const db = new PrismaClient();
  const hash = await bcrypt.hash(DEMO_PASSWORD, SALT_ROUNDS);

  for (const u of demoUsers) {
    await db.user.upsert({
      where: { email: u.email },
      create: {
        email: u.email,
        name: u.name,
        passwordHash: hash,
        role: u.role,
      },
      update: { passwordHash: hash, role: u.role },
    });
    console.log("Upserted:", u.email, u.role);
  }

  await db.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
