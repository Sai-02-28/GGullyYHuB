const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const shipments = await prisma.shipmentRequest.findMany();
  console.log('Total Shipment Requests:', shipments.length);
  shipments.forEach(s => {
    console.log(`- ID: ${s.id}, Origin: ${s.origin}, Dest: ${s.destination}, Status: ${s.status}`);
  });
  process.exit(0);
}

check();
