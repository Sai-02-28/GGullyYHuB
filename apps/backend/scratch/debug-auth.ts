import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debug() {
  const emails = ['sharath@gmail.com', 'supplier@precisionmetal.com'];
  
  for (const email of emails) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        manufacturer: true
      }
    });
    
    console.log(`--- User: ${email} ---`);
    if (user) {
      console.log('User Role:', user.role);
      console.log('User isActive:', user.isActive);
      if (user.manufacturer) {
        console.log('Manufacturer Status:', user.manufacturer.status);
      } else {
        console.log('No Manufacturer profile found for this user');
      }
    } else {
      console.log('User not found');
    }
  }
}

debug()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
