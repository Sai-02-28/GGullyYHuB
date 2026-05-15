import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  const users = await prisma.user.findMany({ select: { email: true, role: true } });
  console.log('Users and Roles:', users);
}

check()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
