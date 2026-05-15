const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debug() {
  const rfq = await prisma.enquiry.findUnique({ where: { enquiryNumber: 'ENQ0009' } });
  const mfg = await prisma.manufacturer.findFirst({ where: { email: 'jitesh@gmail.com' }, include: { categories: true } });

  console.log('RFQ:', { num: rfq.enquiryNumber, catId: rfq.categoryId, city: rfq.city, status: rfq.status });
  console.log('MFG:', { name: mfg.companyName, city: mfg.city, status: mfg.status, cats: mfg.categories.map(c => c.categoryId) });

  const isCatMatch = mfg.categories.some(c => c.categoryId === rfq.categoryId);
  const isCityMatch = mfg.city && rfq.city && mfg.city.toLowerCase() === rfq.city.toLowerCase();

  console.log('RESULTS:', { isCatMatch, isCityMatch });

  if (isCatMatch && isCityMatch) {
    console.log('Match Found! Creating link...');
    await prisma.enquiryManufacturer.upsert({
      where: { enquiryId_manufacturerId: { enquiryId: rfq.id, manufacturerId: mfg.id } },
      update: {},
      create: { enquiryId: rfq.id, manufacturerId: mfg.id }
    });
    await prisma.enquiry.update({ where: { id: rfq.id }, data: { status: 'MATCHED' } });
  }

  process.exit(0);
}

debug();
