const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkDuplicates() {
  console.log('--- Checking for duplicates ---');
  
  const tables = [
    { name: 'user', field: 'email' },
    { name: 'industry', field: 'name' },
    { name: 'category', field: 'name' },
    { name: 'capability', field: 'name' },
    { name: 'logisticsProvider', field: 'gstNumber' },
    { name: 'manufacturer', field: 'gstNumber' }
  ];

  for (const table of tables) {
    const records = await prisma[table.name].findMany();
    const counts = {};
    records.forEach(r => {
      const key = r[table.field]?.toString().toLowerCase().trim();
      if (!key) return;
      counts[key] = (counts[key] || 0) + 1;
    });

    const dupes = Object.entries(counts).filter(([k, v]) => (v as number) > 1);
    console.log(`${table.name}: ${dupes.length} duplicates found.`);
    if (dupes.length > 0) {
      console.log('Sample:', dupes.slice(0, 3));
    }
  }

  await prisma.$disconnect();
}

checkDuplicates();
