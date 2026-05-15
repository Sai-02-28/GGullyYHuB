import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const allCats = await prisma.category.findMany();
  console.log('--- ALL CATEGORIES ---');
  allCats.forEach(c => console.log(`- ${c.name} (${c.id})`));

  const allInds = await prisma.industry.findMany();
  console.log('--- ALL INDUSTRIES ---');
  allInds.forEach(i => console.log(`- ${i.name} (${i.id})`));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
