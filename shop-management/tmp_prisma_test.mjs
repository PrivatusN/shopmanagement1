import { PrismaClient } from '@prisma/client';
const p = new PrismaClient({ log: ['query'] });
console.log('connected');
await p.$disconnect();
