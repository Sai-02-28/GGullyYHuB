import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const shipments = await prisma.shipmentRequest.findMany({
    include: { quotes: true }
  });
  console.log('Total Shipments:', shipments.length);
  
  const providers = await prisma.logisticsProvider.findMany({
    include: { sAreas: { include: { serviceArea: true } } }
  });
  console.log('\nProviders:');
  providers.forEach(p => {
    console.log(`- ${p.companyName} (ID: ${p.id}, UserID: ${p.userId}): PanIndia(bool)=${p.operatesPanIndia}, Location="${p.location}"`);
  });

  const quotes = await prisma.transportQuote.findMany({
    include: { shipment: true, logistics: true }
  });
  console.log('\nTransport Quotes:', quotes.length);
  quotes.forEach(q => {
    console.log(`- [${q.isSelected ? 'SELECTED' : 'PENDING'}] ${q.providerName} (LogisticsID: ${q.logisticsId}) for ${q.shipment.origin} -> ${q.shipment.destination}: ₹${q.amount}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());
