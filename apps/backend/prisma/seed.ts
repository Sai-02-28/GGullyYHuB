import { PrismaClient, Role, ApprovalStatus, EnquiryStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     // Replace spaces with -
    .replace(/[^\w-]+/g, '')  // Remove all non-word chars
    .replace(/--+/g, '-')     // Replace multiple - with single -
    .replace(/^-+/, '')       // Trim - from start of text
    .replace(/-+$/, '');      // Trim - from end of text
}

async function main() {
  console.log('🌱 Restructuring GullyHub Taxonomy and Seeding...');

  const hash = (pw: string) => bcrypt.hash(pw, 10);

  // Clear existing data (Be careful in production!)
  // await prisma.logisticsProvider.deleteMany();
  // await prisma.enquiry.deleteMany();
  // await prisma.buyer.deleteMany();
  // ...

  // ── Admin ──────────────────────────────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where: { email: 'admin@gullyhub.com' },
    update: {},
    create: { email: 'admin@gullyhub.com', password: await hash('password123'), name: 'Admin User', role: Role.ADMIN },
  });

  // ── TAXONOMY DATA ──────────────────────────────────────────────────────────
  const taxonomy = [
    {
      industry: 'Metal & Heavy Engineering',
      icon: '⚙️',
      categories: [
        {
          name: 'CNC Machining',
          capabilities: ['Precision Milling', 'CNC Turning', '5 Axis Machining', 'Surface Grinding', 'Wire Cut EDM', 'Precision Drilling']
        },
        {
          name: 'Fabrication',
          capabilities: ['MIG Welding', 'TIG Welding', 'Laser Cutting', 'Sheet Metal Bending', 'Plasma Cutting', 'Structural Steel Fabrication']
        },
        {
          name: 'Casting & Forging',
          capabilities: ['Sand Casting', 'Die Casting', 'Investment Casting', 'Drop Forging', 'Closed Die Forging', 'Heat Treatment']
        },
        {
          name: 'Tool & Die Making',
          capabilities: ['Injection Molds', 'Press Tools', 'Jigs & Fixtures', 'Progressive Dies', 'Blow Molds']
        }
      ]
    },
    {
      industry: 'Electronics Manufacturing',
      icon: '💻',
      categories: [
        {
          name: 'PCB Assembly',
          capabilities: ['SMT Assembly', 'Through Hole Assembly', 'PCB Testing', 'BGA Rework', 'Conformal Coating']
        },
        {
          name: 'Electronic Enclosures',
          capabilities: ['Plastic Enclosures', 'Metal Cabinets', 'IP Rated Boxes', 'Chassis Fabrication']
        },
        {
          name: 'Wire Harnessing',
          capabilities: ['Automotive Harness', 'Industrial Cables', 'Connector Overmolding', 'Crimping']
        }
      ]
    },
    {
      industry: 'Plastic & Polymers',
      icon: '🧪',
      categories: [
        {
          name: 'Injection Molding',
          capabilities: ['ABS Injection', 'Nylon Components', 'Insert Molding', 'Overmolding', 'Micro Molding']
        },
        {
          name: 'Blow Molding',
          capabilities: ['HDPE Bottles', 'PET Containers', 'Industrial Tanks', 'Custom Blow Molds']
        },
        {
          name: 'Extrusion',
          capabilities: ['PVC Pipes', 'Profile Extrusion', 'Sheet Extrusion', 'Co-extrusion']
        }
      ]
    },
    {
      industry: 'Packaging & Printing',
      icon: '📦',
      categories: [
        {
          name: 'Flexible Packaging',
          capabilities: ['Stand up Pouches', 'Laminated Films', 'Zipper Bags', 'Vacuum Pouches']
        },
        {
          name: 'Corrugated Packaging',
          capabilities: ['Shipping Boxes', 'Printed Cartons', 'Die Cut Boxes', 'Heavy Duty Pallets']
        },
        {
          name: 'Label Printing',
          capabilities: ['Self Adhesive Labels', 'Shrink Sleeves', 'Barcoded Labels', 'Digital Printing']
        }
      ]
    }
  ];

  for (const indData of taxonomy) {
    const industry = await prisma.industry.upsert({
      where: { slug: slugify(indData.industry) },
      update: { icon: indData.icon },
      create: { name: indData.industry, slug: slugify(indData.industry), icon: indData.icon }
    });

    for (const catData of indData.categories) {
      const category = await prisma.category.upsert({
        where: { slug: slugify(catData.name) },
        update: { industryId: industry.id },
        create: { name: catData.name, slug: slugify(catData.name), industryId: industry.id }
      });

      for (const capName of catData.capabilities) {
        await prisma.capability.upsert({
          where: { slug: slugify(capName) },
          update: { categoryId: category.id },
          create: { name: capName, slug: slugify(capName), categoryId: category.id }
        });
      }
    }
  }

  // ── LOGISTICS MASTER DATA ──────────────────────────────────────────────────
  const serviceAreasMaster = [
    'Karnataka', 'Tamil Nadu', 'Maharashtra', 'Delhi NCR', 'Telangana', 'Andhra Pradesh', 'Pan India'
  ];
  for (const name of serviceAreasMaster) {
    await prisma.serviceArea.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name) },
    });
  }

  const vehicleTypesMaster = [
    'Mini Truck', 'Pickup Truck', 'Tempo', 'Container Truck', 'Trailer', 'Courier Van', 'Flatbed'
  ];
  for (const name of vehicleTypesMaster) {
    await prisma.vehicleType.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name) },
    });
  }

  const capacitiesMaster = [
    '1 Ton', '5 Ton', '10 Ton', '20 Ton', '40 Ton'
  ];
  for (const name of capacitiesMaster) {
    await prisma.vehicleCapacity.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name) },
    });
  }

  console.log('✅ Logistics Master Data seeded.');

  console.log('✅ Taxonomy seeded successfully.');

  // ── Demo Data ─────────────────────────────────────────────────────────────
  console.log('✅ Demo data seeding skipped to maintain database integrity.');

  console.log('✅ Demo data seeded.');
  console.log('🎉 Restructuring Complete!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
