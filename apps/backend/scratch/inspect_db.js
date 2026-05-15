const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.count();
  const manufacturers = await prisma.manufacturer.count();
  const buyers = await prisma.buyer.count();
  const logistics = await prisma.logisticsProvider.count();
  const enquiries = await prisma.enquiry.count();
  const enqMfgs = await prisma.enquiryManufacturer.count();
  const quotes = await prisma.quote.count();
  const shipments = await prisma.shipmentRequest.count();
  const transQuotes = await prisma.transportQuote.count();

  console.log('--- DB Stats ---');
  console.log('Users:', users);
  console.log('Manufacturers:', manufacturers);
  console.log('Buyers:', buyers);
  console.log('Logistics Providers:', logistics);
  console.log('Enquiries:', enquiries);
  console.log('Enquiry-Manufacturer Matches:', enqMfgs);
  console.log('Quotes:', quotes);
  console.log('Shipment Requests:', shipments);
  console.log('Transport Quotes:', transQuotes);

  const enqs = await prisma.enquiry.findMany({ take: 5, select: { id: true, requirement: true, status: true } });
  console.log('\n--- Recent Enquiries ---');
  console.table(enqs);

  const lp = await prisma.logisticsProvider.findMany({ take: 5, select: { id: true, companyName: true, status: true } });
  console.log('\n--- Recent Logistics Providers ---');
  console.table(lp);
}

main().catch(console.error).finally(() => prisma.$disconnect());
