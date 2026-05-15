import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  const categories = await prisma.category.findMany({
    include: {
      manufacturers: true,
      enquiries: true
    }
  });

  console.log('JSON Output Start');
  console.log(JSON.stringify(categories.map(c => ({
    name: c.name,
    mfgCount: c.manufacturers.length,
    enqCount: c.enquiries.length
  }))));
  console.log('JSON Output End');
}

check()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
