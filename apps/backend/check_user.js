const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const user = await prisma.user.findUnique({
    where: { email: 'akash@gmail.com' },
    include: { buyer: true }
  });
  console.log('USER:', JSON.stringify(user, null, 2));
  process.exit(0);
}

check();
