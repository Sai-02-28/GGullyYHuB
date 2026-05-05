import { PrismaClient, Role, ApprovalStatus, EnquiryStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding GullyHub database...\n');

  const hash = (pw: string) => bcrypt.hash(pw, 10);

  // ── Admin ──────────────────────────────────────────────────────────────────
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@gullyhub.com' },
    update: {},
    create: { email: 'admin@gullyhub.com', password: await hash('password123'), name: 'Admin User', role: Role.ADMIN },
  });
  console.log('✅ Admin user');

  // ── Industries ─────────────────────────────────────────────────────────────
  const [metalInd, autoInd, textileInd, chemInd, packInd, foodInd, pharmaInd, elecInd] = await Promise.all([
    prisma.industry.upsert({ where: { name: 'Metal & Heavy Engineering' }, update: {}, create: { name: 'Metal & Heavy Engineering' } }),
    prisma.industry.upsert({ where: { name: 'Automotive Manufacturing' }, update: {}, create: { name: 'Automotive Manufacturing' } }),
    prisma.industry.upsert({ where: { name: 'Textile & Apparel' }, update: {}, create: { name: 'Textile & Apparel' } }),
    prisma.industry.upsert({ where: { name: 'Chemical & Petrochemical' }, update: {}, create: { name: 'Chemical & Petrochemical' } }),
    prisma.industry.upsert({ where: { name: 'Packaging & Labels' }, update: {}, create: { name: 'Packaging & Labels' } }),
    prisma.industry.upsert({ where: { name: 'Food & Beverage Processing' }, update: {}, create: { name: 'Food & Beverage Processing' } }),
    prisma.industry.upsert({ where: { name: 'Pharmaceutical & Healthcare' }, update: {}, create: { name: 'Pharmaceutical & Healthcare' } }),
    prisma.industry.upsert({ where: { name: 'Electronics & PCB' }, update: {}, create: { name: 'Electronics & PCB' } }),
  ]);
  console.log('✅ Industries (8)');

  // ── Categories ─────────────────────────────────────────────────────────────
  const upsertCat = (name: string, industryId: string) =>
    prisma.category.upsert({ where: { name_industryId: { name, industryId } }, update: {}, create: { name, industryId } });

  const [cncCat, fabCat, toolCat, laserCat, castingCat, foodPackCat, labelCat, injMoldCat, pcbCat, weldCat] = await Promise.all([
    upsertCat('CNC Machining', metalInd.id),
    upsertCat('Fabrication', metalInd.id),
    upsertCat('Tool & Die Making', metalInd.id),
    upsertCat('Laser Cutting', metalInd.id),
    upsertCat('Casting & Forging', metalInd.id),
    upsertCat('Food Grade Packaging', packInd.id),
    upsertCat('Label Printing', packInd.id),
    upsertCat('Injection Molding', autoInd.id),
    upsertCat('PCB Assembly', elecInd.id),
    upsertCat('Welding & Fabrication', metalInd.id),
  ]);
  console.log('✅ Categories (10)');

  // ── Capabilities ───────────────────────────────────────────────────────────
  const upsertCap = (name: string, categoryId: string) =>
    prisma.capability.upsert({ where: { name_categoryId: { name, categoryId } }, update: {}, create: { name, categoryId } });

  const caps = await Promise.all([
    upsertCap('Milling & Turning', cncCat.id),
    upsertCap('5-Axis Machining', cncCat.id),
    upsertCap('Precision Tolerances', cncCat.id),
    upsertCap('Aluminum & Steel', cncCat.id),
    upsertCap('Sheet Metal Cutting', laserCat.id),
    upsertCap('Steel Structures', fabCat.id),
    upsertCap('Tool Design', toolCat.id),
    upsertCap('Flexible Pouches', foodPackCat.id),
    upsertCap('Plastic Molds', injMoldCat.id),
    upsertCap('SMT Assembly', pcbCat.id),
    upsertCap('MIG/TIG Welding', weldCat.id),
    upsertCap('Investment Casting', castingCat.id),
  ]);
  console.log('✅ Capabilities (12)');

  // ── Manufacturer Users ─────────────────────────────────────────────────────
  const mfgSeed = [
    {
      email: 'vikram@precisiontools.com', name: 'Vikram Singh',
      company: 'Precision Tools & Dies', contact: 'Vikram Singh',
      phone: '+91 94321 09876', location: 'Faridabad, Haryana',
      gst: '06AABCU9603R1ZU', year: 2010, emp: '50-100',
      desc: 'Specialist in precision tool and die manufacturing for automotive and industrial applications.',
      certs: ['ISO 9001:2015'], status: ApprovalStatus.PENDING,
      cats: [cncCat.id, toolCat.id], caps: [caps[0].id, caps[6].id],
    },
    {
      email: 'priya@advancedcnc.com', name: 'Priya Sharma',
      company: 'Advanced CNC Solutions', contact: 'Priya Sharma',
      phone: '+91 98765 43210', location: 'Bangalore, Karnataka',
      gst: '29AABCA1234B1ZP', year: 2015, emp: '20-50',
      desc: 'Advanced CNC machining solutions for aerospace and medical devices.',
      certs: ['ISO 9001:2015', 'AS9100'], status: ApprovalStatus.PENDING,
      cats: [cncCat.id, fabCat.id], caps: [caps[0].id, caps[1].id, caps[2].id],
    },
    {
      email: 'rajesh@precisionmetal.com', name: 'Rajesh Kumar',
      company: 'Precision Metal Works Pvt Ltd', contact: 'Rajesh Kumar',
      phone: '+91 91234 56789', location: 'Pune, Maharashtra',
      gst: '27AADCP0123A1ZL', year: 2008, emp: '100-200',
      desc: 'Heavy fabrication and precision metalwork for industrial clients.',
      certs: ['ISO 9001:2015'], status: ApprovalStatus.PENDING,
      cats: [fabCat.id, laserCat.id], caps: [caps[4].id, caps[5].id],
    },
    {
      email: 'kavita@flexiprint.com', name: 'Kavita Desai',
      company: 'FlexiPrint Solutions', contact: 'Kavita Desai',
      phone: '+91 99876 54321', location: 'Mumbai, Maharashtra',
      gst: '27AACPF1234C1ZQ', year: 2012, emp: '20-50',
      desc: 'Flexible packaging and label printing for FMCG and pharma.',
      certs: ['BRC Packaging'], status: ApprovalStatus.REJECTED,
      cats: [foodPackCat.id, labelCat.id], caps: [caps[7].id],
    },
    {
      email: 'amit@greenpack.com', name: 'Amit Patel',
      company: 'GreenPack Industries', contact: 'Amit Patel',
      phone: '+91 97654 32109', location: 'Ahmedabad, Gujarat',
      gst: '24AACPG9876D1ZR', year: 2011, emp: '50-100',
      desc: 'Eco-friendly packaging solutions for food and beverage industry.',
      certs: ['ISO 22000', 'BRC'], status: ApprovalStatus.APPROVED,
      cats: [foodPackCat.id], caps: [caps[7].id],
    },
    {
      email: 'neha@techmold.com', name: 'Neha Gupta',
      company: 'TechMold Plastics Ltd', contact: 'Neha Gupta',
      phone: '+91 87654 32198', location: 'Gurgaon, Haryana',
      gst: '06AACPT4567E1ZS', year: 2016, emp: '10-20',
      desc: 'Plastic injection molding and rapid prototyping services.',
      certs: ['ISO 9001:2015'], status: ApprovalStatus.APPROVED,
      cats: [injMoldCat.id, labelCat.id], caps: [caps[8].id],
    },
    {
      email: 'arun@autocast.com', name: 'Arun Kumar',
      company: 'AutoCast Foundries', contact: 'Arun Kumar',
      phone: '+91 76543 21987', location: 'Coimbatore, Tamil Nadu',
      gst: '33AACPA7890F1ZT', year: 2005, emp: '200-500',
      desc: 'Metal casting and foundry operations for automotive components.',
      certs: ['IATF 16949', 'ISO 9001:2015'], status: ApprovalStatus.APPROVED,
      cats: [cncCat.id, castingCat.id], caps: [caps[0].id, caps[11].id],
    },
    {
      email: 'sunita@weldmaster.com', name: 'Sunita Rao',
      company: 'WeldMaster Engineering', contact: 'Sunita Rao',
      phone: '+91 88765 43219', location: 'Hyderabad, Telangana',
      gst: '36AACPW3456G1ZU', year: 2013, emp: '50-100',
      desc: 'Industrial welding and structural steel fabrication.',
      certs: ['ISO 3834'], status: ApprovalStatus.APPROVED,
      cats: [weldCat.id, fabCat.id], caps: [caps[10].id, caps[5].id],
    },
  ];

  const mfgMap: Record<string, any> = {};
  for (const m of mfgSeed) {
    const u = await prisma.user.upsert({
      where: { email: m.email }, update: {},
      create: { email: m.email, password: await hash('password123'), name: m.name, role: Role.MANUFACTURER },
    });
    const mfg = await prisma.manufacturer.upsert({
      where: { userId: u.id },
      update: {
        companyName: m.company,
        contactPerson: m.contact,
        email: m.email,
        phone: m.phone,
        location: m.location,
        gstNumber: m.gst,
        yearEstablished: m.year,
        employeeCount: m.emp,
        description: m.desc,
        certifications: m.certs,
        status: m.status,
      },
      create: {
        userId: u.id, companyName: m.company, contactPerson: m.contact,
        email: m.email, phone: m.phone, location: m.location,
        gstNumber: m.gst, yearEstablished: m.year, employeeCount: m.emp,
        description: m.desc, certifications: m.certs, status: m.status,
        categories: { create: m.cats.map(id => ({ categoryId: id })) },
        capabilities: { create: m.caps.map(id => ({ capabilityId: id })) },
      },
    });
    // Ensure category/capability join rows exist (idempotent)
    for (const catId of m.cats) {
      await prisma.manufacturerCategory.upsert({
        where: { manufacturerId_categoryId: { manufacturerId: mfg.id, categoryId: catId } },
        update: {},
        create: { manufacturerId: mfg.id, categoryId: catId },
      });
    }
    for (const capId of m.caps) {
      await prisma.manufacturerCapability.upsert({
        where: { manufacturerId_capabilityId: { manufacturerId: mfg.id, capabilityId: capId } },
        update: {},
        create: { manufacturerId: mfg.id, capabilityId: capId },
      });
    }
    mfgMap[m.company] = mfg;
  }
  console.log('✅ Manufacturers (8)');

  // ── Buyer ──────────────────────────────────────────────────────────────────
  const buyerU = await prisma.user.upsert({
    where: { email: 'rohit@techcorp.com' }, update: {},
    create: { email: 'rohit@techcorp.com', password: await hash('password123'), name: 'Rohit Mehta', role: Role.BUYER },
  });
  const buyer = await prisma.buyer.upsert({
    where: { userId: buyerU.id }, update: {},
    create: { userId: buyerU.id, company: 'TechCorp Industries', phone: '+91 94321 09876' },
  });

  const buyerU2 = await prisma.user.upsert({
    where: { email: 'sneha@foodventures.com' }, update: {},
    create: { email: 'sneha@foodventures.com', password: await hash('password123'), name: 'Sneha Jain', role: Role.BUYER },
  });
  const buyer2 = await prisma.buyer.upsert({
    where: { userId: buyerU2.id }, update: {},
    create: { userId: buyerU2.id, company: 'Food Ventures Pvt Ltd', phone: '+91 87654 32109' },
  });
  console.log('✅ Buyers (2)');

  // ── Enquiries ──────────────────────────────────────────────────────────────
  const enquiriesSeed = [
    {
      num: 'ENQ001', req: 'Custom Metal Brackets', catId: laserCat.id,
      qty: '5000 units', bMin: 500000, bMax: 700000,
      delivery: new Date('2026-04-15'),
      desc: 'Need custom laser-cut metal brackets for industrial equipment. Material: Stainless Steel 304, Thickness: 3mm, Size: 150mm x 100mm. Tolerance: ±0.1mm. Surface finish: Brushed.',
      loc: 'Faridabad, Haryana', buyerId: buyer.id, status: EnquiryStatus.NEW,
    },
    {
      num: 'ENQ002', req: 'Food Grade Packaging Pouches', catId: foodPackCat.id,
      qty: '15000 units', bMin: 150000, bMax: 250000,
      delivery: new Date('2026-04-20'),
      desc: 'Flexible food-grade packaging pouches for snack products. Stand-up pouches with zipper closure, food safe materials.',
      loc: 'Ahmedabad, Gujarat', buyerId: buyer2.id, status: EnquiryStatus.MATCHED,
    },
    {
      num: 'ENQ003', req: 'Injection Molded Plastic Parts', catId: injMoldCat.id,
      qty: '25000 units', bMin: 800000, bMax: 1200000,
      delivery: new Date('2026-05-01'),
      desc: 'Plastic enclosures for electronic devices. ABS material, black color, IP54 rating required.',
      loc: 'Bangalore, Karnataka', buyerId: buyer.id, status: EnquiryStatus.NEW,
    },
    {
      num: 'ENQ004', req: 'CNC Machined Precision Shafts', catId: cncCat.id,
      qty: '10000 units', bMin: 1000000, bMax: 1500000,
      delivery: new Date('2026-05-15'),
      desc: 'High precision steel shafts for industrial machinery. Tolerance ±0.01mm. Heat treatment required.',
      loc: 'Coimbatore, Tamil Nadu', buyerId: buyer.id, status: EnquiryStatus.IN_PROGRESS,
    },
    {
      num: 'ENQ005', req: 'Prototype 3D Printed Enclosures', catId: cncCat.id,
      qty: '200 units', bMin: 50000, bMax: 80000,
      delivery: new Date('2026-03-30'),
      desc: 'Rapid prototype plastic enclosures for IoT devices. Multiple iterations expected.',
      loc: 'Pune, Maharashtra', buyerId: buyer.id, status: EnquiryStatus.CLOSED,
    },
  ];

  for (const e of enquiriesSeed) {
    const existing = await prisma.enquiry.findUnique({ where: { enquiryNumber: e.num } });
    if (existing) continue;
    const enq = await prisma.enquiry.create({
      data: {
        enquiryNumber: e.num, requirement: e.req, categoryId: e.catId,
        quantity: e.qty, budgetMin: e.bMin, budgetMax: e.bMax,
        targetDeliveryDate: e.delivery, description: e.desc,
        location: e.loc, buyerId: e.buyerId, status: e.status,
      },
    });
    // Match manufacturers for first two
    if (e.num === 'ENQ001') {
      const matched = [mfgMap['Precision Metal Works Pvt Ltd'], mfgMap['Advanced CNC Solutions']].filter(Boolean);
      for (const mfg of matched) {
        await prisma.enquiryManufacturer.upsert({
          where: { enquiryId_manufacturerId: { enquiryId: enq.id, manufacturerId: mfg.id } },
          update: {}, create: { enquiryId: enq.id, manufacturerId: mfg.id },
        });
      }
    }
    if (e.num === 'ENQ002') {
      const matched = [mfgMap['GreenPack Industries']].filter(Boolean);
      for (const mfg of matched) {
        await prisma.enquiryManufacturer.upsert({
          where: { enquiryId_manufacturerId: { enquiryId: enq.id, manufacturerId: mfg.id } },
          update: {}, create: { enquiryId: enq.id, manufacturerId: mfg.id },
        });
      }
    }
  }
  console.log('✅ Enquiries (5)');



  // ── R&D Parent Categories: seed standard parent categories for all industries ──
  const INDUSTRY_PARENT_CATS: Record<string, string[]> = {
    'Automotive Manufacturing':    ['Body & Exterior Parts','Engine & Powertrain','Electrical & Electronics','Interior Components','Chassis & Suspension','Braking Systems','Transmission & Drivetrain','HVAC Systems','Seating & Upholstery','Lighting Systems'],
    'Aerospace & Defence':         ['Airframe Structures','Propulsion Systems','Avionics & Electronics','Landing Gear','Hydraulic Systems','Composite Materials','Fasteners & Fittings','Cabin Interiors','Ground Support Equipment','Defence Ordnance'],
    'Electronics & Semiconductors':['PCB Manufacturing','Semiconductor Devices','Passive Components','Power Electronics','Connectors & Cables','Display Modules','Sensors & Actuators','Embedded Systems','RF & Microwave','LED & Lighting'],
    'Pharmaceutical & Healthcare':  ['Active Pharmaceutical Ingredients','Drug Formulation & Packaging','Medical Devices','Surgical Instruments','Diagnostic Equipment','Hospital Furniture','Prosthetics & Implants','Lab Equipment','Personal Care Products','Nutraceuticals'],
    'Food & Beverage':              ['Food Processing Equipment','Packaging & Containers','Bakery & Confectionery','Dairy Products','Beverages & Drinks','Frozen Foods','Spices & Condiments','Grain Processing','Snacks & Ready-to-Eat','Food Safety Testing'],
    'Textile & Apparel':            ['Yarn & Fibre','Woven Fabrics','Knitted Fabrics','Garments & Apparel','Technical Textiles','Denim & Workwear','Embroidery & Embellishments','Dyeing & Printing','Leather & Footwear','Home Textiles'],
    'Construction & Infrastructure':['Structural Steel','Cement & Concrete','Bricks & Blocks','Plumbing & Sanitary','Electrical Fittings','Roofing Materials','Doors & Windows','Flooring','Paints & Coatings','Interior Fit-out'],
    'Chemical & Petrochemical':     ['Industrial Chemicals','Specialty Chemicals','Agrochemicals','Lubricants & Oils','Paints & Adhesives','Plastics & Polymers','Rubber Products','Dyes & Pigments','Explosives & Propellants','Water Treatment Chemicals'],
    'Metal Fabrication & Machining':['Sheet Metal Fabrication','CNC Machining','Casting & Forging','Welding & Joining','Surface Finishing','Precision Turned Parts','Springs & Fasteners','Pipes & Tubes','Wire & Cable','Stampings & Pressings'],
    'Plastics & Rubber':            ['Injection Moulding','Blow Moulding','Extrusion','Compression Moulding','Thermoforming','Rotational Moulding','Silicone Products','Gaskets & Seals','Hoses & Tubing','Foam Products'],
    'Agriculture & Agro Processing':['Seeds & Seedlings','Fertilisers','Pesticides & Herbicides','Farm Machinery','Irrigation Equipment','Post-Harvest Processing','Cold Storage','Organic Products','Aquaculture','Food Grains & Pulses'],
    'Printing & Packaging':         ['Corrugated Boxes','Flexible Packaging','Rigid Packaging','Labels & Stickers','Offset Printing','Digital Printing','Glass Containers','Metal Cans','Blister Packaging','Tubes & Pouches'],
    'Furniture & Wood Products':    ['Residential Furniture','Office Furniture','Modular Furniture','Wooden Flooring','Plywood & Laminates','Doors & Windows','Garden Furniture','Kitchen Cabinets','Storage Solutions','Decorative Items'],
    'Renewable Energy':             ['Solar Panels & Modules','Wind Turbine Components','Batteries & Energy Storage','Inverters & Converters','Solar Mounting Structures','EV Components','Biogas Systems','Hydropower Equipment','LED Lighting','Smart Grid Components'],
    'Mining & Minerals':            ['Drilling Equipment','Crushing & Screening','Material Handling','Mining Safety Equipment','Industrial Minerals','Coal & Coke','Iron Ore & Steel','Cement Raw Materials','Precious Metals','Industrial Gases'],
    'Logistics & Warehousing':      ['Warehousing Equipment','Conveyor Systems','Forklifts & Material Movers','Racking & Shelving','Packaging Equipment','Cold Chain Logistics','Fleet Management','Cargo Containers','Loading Bays','Inventory Management Systems'],
  };

  // Seed parent categories for each industry
  const allIndustriesForCats = await prisma.industry.findMany();
  for (const ind of allIndustriesForCats) {
    const pCats = INDUSTRY_PARENT_CATS[ind.name] ?? [];
    for (const catName of pCats) {
      try {
        await prisma.category.upsert({
          where: { name_industryId: { name: catName, industryId: ind.id } },
          update: {},
          create: { name: catName, industryId: ind.id },
        });
      } catch { /* skip duplicates */ }
    }
  }
  console.log('OK Parent categories seeded for all industries');

  // ── Demo Supplier account — linked to a manufacturer profile ──────────────
  const supplierDemoUser = await prisma.user.upsert({
    where: { email: 'supplier@precisionmetal.com' },
    update: {},
    create: { email: 'supplier@precisionmetal.com', password: await hash('password123'), name: 'Rajesh Kumar', role: Role.MANUFACTURER },
  });
  // Give the demo supplier a manufacturer profile so the portal loads
  await prisma.manufacturer.upsert({
    where: { userId: supplierDemoUser.id },
    update: {},
    create: {
      userId: supplierDemoUser.id,
      companyName: 'Precision Metal Works Pvt Ltd',
      contactPerson: 'Rajesh Kumar',
      email: 'supplier@precisionmetal.com',
      phone: '+91 98765 43210',
      location: 'Pune',
      city: 'Pune',
      state: 'Maharashtra',
      gstNumber: '27AADCP1234R1Z5',
      status: ApprovalStatus.APPROVED,
      hasTrustSeal: true,
      rating: 4.7,
      totalOrders: 38,
      certifications: ['ISO 9001:2015', 'AS9100'],
      description: 'Precision machined components for automotive and aerospace industries',
    },
  });
  console.log('OK Demo supplier user + manufacturer profile (supplier@precisionmetal.com)');

  // ── Logistics demo user ──────────────────────────────────────────────────
  const logisticsUser = await prisma.user.upsert({
    where: { email: 'ops@delhivery-gh.com' },
    update: {},
    create: { email: 'ops@delhivery-gh.com', password: await hash('password123'), name: 'Delhivery GullyHub', role: Role.LOGISTICS },
  });
  await prisma.logisticsProvider.upsert({
    where: { userId: logisticsUser.id },
    update: {},
    create: {
      userId: logisticsUser.id,
      companyName: 'Delhivery GullyHub Express',
      contactPerson: 'Ops Manager',
      email: 'ops@delhivery-gh.com',
      phone: '+91 9900112233',
      location: 'Mumbai, Maharashtra',
      vehicleTypes: ['Mini Truck', 'Medium Truck', 'Heavy Truck', 'Courier'],
      serviceAreas: ['Maharashtra', 'Gujarat', 'Karnataka', 'Delhi NCR', 'Tamil Nadu'],
      gstNumber: '27AABCD1234E1ZX',
      status: 'APPROVED',
      rating: 4.6,
      totalShipments: 142,
    },
  });
  console.log('OK Logistics provider (ops@delhivery-gh.com)');

  console.log('\n🎉 Seed complete!\n');
  console.log('📋 Login credentials:');
  console.log('   Admin:        admin@gullyhub.com      / password123');
  console.log('   Manufacturer: vikram@precisiontools.com / password123');
  console.log('   Buyer:        rohit@techcorp.com       / password123\n');
}

main().catch(console.error).finally(() => prisma.$disconnect());
