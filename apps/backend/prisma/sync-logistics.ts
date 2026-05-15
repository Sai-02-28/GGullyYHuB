
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const STATES = ['Andhra Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
const VEHICLE_TYPES = ['Mini Truck (< 1 ton)','Light Commercial (1–3.5 ton)','Medium Truck (3.5–10 ton)','Heavy Truck (10–40 ton)','Trailer/HCV','Courier/Last Mile','Refrigerated','Tanker/Liquid'];

function slugify(text: string) {
  return text.toString().toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-').replace(/^-+/, '').replace(/-+$/, '');
}

async function main() {
  console.log('Syncing Logistics Master Data...');

  for (const name of STATES) {
    await prisma.serviceArea.upsert({
      where: { slug: slugify(name) },
      update: { name },
      create: { name, slug: slugify(name) },
    });
  }

  for (const name of VEHICLE_TYPES) {
    await prisma.vehicleType.upsert({
      where: { slug: slugify(name) },
      update: { name },
      create: { name, slug: slugify(name) },
    });
  }

  console.log('✅ Done!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
