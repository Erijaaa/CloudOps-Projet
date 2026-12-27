import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client.js';


const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const user = await prisma.user.upsert({
    where: { email: 'admin@cloudops.com' },
    update: {},
    create: {
      email: 'admin@cloudops.com',
      name: 'Admin',
      password: await bcrypt.hash('Admin1234!', 10),
      role: 'ADMIN',
    },
  });
  console.log('Admin créé:', user.email, user.role);
  console.log('Total users:', await prisma.user.count());
}

main()
  .catch((e) => {
    console.error('ERREUR SEED:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());