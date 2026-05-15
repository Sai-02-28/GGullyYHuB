const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function reproduce() {
  console.log('--- REPRODUCTION: NEW DELHI RFQ ---');
  
  // 1. Find a buyer and a Delhi supplier
  const buyer = await prisma.buyer.findFirst();
  const supplier = await prisma.manufacturer.findFirst({ where: { email: 'jitesh@gmail.com' } });
  
  if (!buyer || !supplier) {
    console.log('Buyer or Supplier not found');
    process.exit(1);
  }

  const categoryId = supplier.categoryId || 'cmp4aqllh00197w27yk6uq082'; // Tool & Die

  // 2. Create a DRAFT
  const draft = await prisma.enquiry.create({
    data: {
      enquiryNumber: 'REQ-' + Date.now(),
      requirement: 'Reproduction Test RFQ',
      categoryId: categoryId,
      quantity: '100',
      buyerId: buyer.id,
      status: 'DRAFT'
    }
  });

  console.log(`Created Draft: ${draft.enquiryNumber}`);

  // 3. Complete RFQ with marketplaceLocation = Delhi
  console.log('Completing RFQ with marketplaceLocation="Delhi"...');
  const updated = await prisma.enquiry.update({
    where: { id: draft.id },
    data: {
      location: 'Some City',
      marketplaceLocation: 'Delhi',
      city: 'Some City', // Destination
      status: 'NEW'
    }
  });

  // 4. Simulate the matching engine logic from EnquiriesService
  console.log('Simulating Matching Engine...');
  const routeLocation = updated.marketplaceLocation || updated.location;
  const searchCity = routeLocation.split(',')[0].trim();
  
  console.log(`Matching City: ${searchCity}`);

  const candidates = await prisma.manufacturer.findMany({
    where: {
      status: 'APPROVED',
      categories: { some: { categoryId: updated.categoryId } }
    }
  });

  console.log(`Total approved manufacturers in category: ${candidates.length}`);
  
  const matches = candidates.filter(m => {
    const mCity = m.city?.toLowerCase();
    const sCity = searchCity.toLowerCase();
    return mCity === sCity || mCity.includes(sCity) || sCity.includes(mCity);
  });

  console.log(`Matches found: ${matches.length}`);
  matches.forEach(m => console.log(` - Matched with: ${m.companyName} (City: ${m.city})`));

  const isJiteshMatched = matches.some(m => m.id === supplier.id);
  console.log(`IS JITESH MATCHED? ${isJiteshMatched ? 'YES' : 'NO'}`);

  // Cleanup
  await prisma.enquiry.delete({ where: { id: draft.id } });
  
  process.exit(0);
}

reproduce();
