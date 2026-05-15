import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function reset() {
  const email = 'sharath@gmail.com';
  const hashed = await bcrypt.hash('password123', 10);
  
  const user = await prisma.user.update({
    where: { email },
    data: { password: hashed }
  });
  
  console.log(`Successfully reset password for ${email} to 'password123'`);
}

reset()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
