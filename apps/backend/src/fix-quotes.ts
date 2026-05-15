import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  console.log('Starting quote link migration...');
  
  const quotes = await prisma.transportQuote.findMany({
    where: { logisticsId: null },
  });

  console.log(`Found ${quotes.length} unlinked quotes.`);

  for (const quote of quotes) {
    // Try to find a logistics provider with the same company name
    const provider = await prisma.logisticsProvider.findFirst({
      where: {
        OR: [
          { companyName: quote.providerName },
          { companyName: { contains: quote.providerName, mode: 'insensitive' } }
        ]
      }
    });

    if (provider) {
      await prisma.transportQuote.update({
        where: { id: quote.id },
        data: { logisticsId: provider.id }
      });
      console.log(`Linked quote ${quote.id} to provider "${provider.companyName}" (ID: ${provider.id})`);
    } else {
      console.log(`Could not find provider for quote ${quote.id} (Provider Name: "${quote.providerName}")`);
    }
  }

  console.log('Migration completed.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
