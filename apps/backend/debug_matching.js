const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function debugMatching() {
  const enquiry = await prisma.enquiry.findUnique({
    where: { enquiryNumber: 'ENQ0009' },
    include: { category: true, capabilities: true }
  });
  
  if (!enquiry) {
    console.log('Enquiry ENQ0009 not found');
    process.exit(1);
  }

  console.log('ENQUIRY:', JSON.stringify({
    id: enquiry.id,
    num: enquiry.enquiryNumber,
    catId: enquiry.categoryId,
    catName: enquiry.category.name,
    loc: enquiry.location,
    mktLoc: enquiry.marketplaceLocation,
    status: enquiry.status
  }, null, 2));

  const city = (enquiry.marketplaceLocation || enquiry.location || '').split(',')[0].trim();
  console.log('SEARCH CITY:', city);

  const mfgs = await prisma.manufacturer.findMany({
    where: {
      status: 'APPROVED'
    },
    include: {
      categories: { include: { category: true } },
      capabilities: { include: { capability: true } }
    }
  });

  console.log('ALL APPROVED MANUFACTURERS:');
  mfgs.forEach(m => {
    console.log(`- ${m.companyName}: City=${m.city}, State=${m.state}, Cats=${m.categories.map(c => c.category.name).join(', ')}`);
  });

  process.exit(0);
}

debugMatching();
