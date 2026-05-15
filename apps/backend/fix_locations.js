const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fix() {
  console.log('--- FIXING MANUFACTURER LOCATIONS ---');
  const mfgs = await prisma.manufacturer.findMany();
  for (const m of mfgs) {
    if (m.location) {
      const city = m.location.split(',')[0].trim();
      const state = m.location.includes(',') ? m.location.split(',').reverse()[1]?.trim() : null;
      console.log(`Updating ${m.companyName}: Location="${m.location}" -> City="${city}", State="${state}"`);
      await prisma.manufacturer.update({
        where: { id: m.id },
        data: { city, state }
      });
    }
  }

  console.log('\n--- FIXING ENQUIRY LOCATIONS ---');
  const enqs = await prisma.enquiry.findMany();
  for (const e of enqs) {
    if (e.location && (!e.city || !e.state)) {
      const city = e.location.split(',')[0].trim();
      const state = e.location.includes(',') ? e.location.split(',').reverse()[1]?.trim() : null;
      console.log(`Updating ENQ ${e.enquiryNumber}: Location="${e.location}" -> City="${city}", State="${state}"`);
      await prisma.enquiry.update({
        where: { id: e.id },
        data: { city, state }
      });
    }
  }

  console.log('\n--- RE-RUNNING MATCHING FOR RECENT RFQs ---');
  // Re-run matching for all RFQs that are currently NEW or MATCHED to ensure they are visible to correct suppliers
  const recentRfqs = await prisma.enquiry.findMany({
    where: { status: { in: ['NEW', 'MATCHED'] } },
    include: { capabilities: true }
  });

  for (const rfq of recentRfqs) {
    console.log(`Matching RFQ ${rfq.enquiryNumber}...`);
    // We need to call the matching logic here. 
    // Since we can't easily call the service method from a script without full Nest context, 
    // we'll implement a simplified version or just clear and re-run.
    
    const city = (rfq.marketplaceLocation || rfq.location || '').split(',')[0].trim();
    const capabilityIds = rfq.capabilities.map(c => c.capabilityId);

    const matches = await prisma.manufacturer.findMany({
      where: {
        status: 'APPROVED',
        categories: { some: { categoryId: rfq.categoryId } },
        ...(city && { city: { contains: city, mode: 'insensitive' } }),
        ...(capabilityIds.length > 0 && {
          capabilities: { some: { capabilityId: { in: capabilityIds } } }
        })
      }
    });

    if (matches.length > 0) {
      console.log(`  Found ${matches.length} matches for ${rfq.enquiryNumber}`);
      const matchData = matches.map(m => ({ enquiryId: rfq.id, manufacturerId: m.id }));
      await prisma.enquiryManufacturer.createMany({
        data: matchData,
        skipDuplicates: true
      });
      await prisma.enquiry.update({
        where: { id: rfq.id },
        data: { status: 'MATCHED' }
      });
    } else {
      console.log(`  No matches found for ${rfq.enquiryNumber}`);
    }
  }

  console.log('\nDONE.');
  process.exit(0);
}

fix();
