const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@cityconnect.local';
  const password = 'password123';
  const password_hash = await bcrypt.hash(password, 10);

  const admin = await prisma.adminUser.upsert({
    where: { email },
    update: {
      password_hash,
      role: 'SUPER_ADMIN',
    },
    create: {
      email,
      name: 'Super Admin',
      password_hash,
      role: 'SUPER_ADMIN',
    },
  });

  console.log(`Created/updated super admin: ${admin.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
