const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const mfgs = await prisma.manufacturer.findMany({
    include: {
      user: true,
      categories: true
    }
  });
  console.log('Total Manufacturers:', mfgs.length);
  mfgs.forEach(m => {
    console.log(`- ID: ${m.id}, Company: ${m.companyName}, Status: ${m.status}, User: ${m.user?.email}`);
  });
  process.exit(0);
}

check();
