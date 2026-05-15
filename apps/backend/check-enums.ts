import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  const mfgs = await prisma.manufacturer.findMany({ select: { status: true } });
  const enqs = await prisma.enquiry.findMany({ select: { status: true } });

  console.log('Manufacturer Statuses:', Array.from(new Set(mfgs.map(m => m.status))));
  console.log('Enquiry Statuses:', Array.from(new Set(enqs.map(e => e.status))));
}

check()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
