import { PrismaClient } from '../generated/prisma/client';
import { withAccelerate } from '@prisma/extension-accelerate';

// In Prisma 7, the client is ESM and generated to a custom output path.
// We still reuse a single instance during development to avoid exhausting DB connections.

const globalForPrisma = globalThis;

const prismaClient =
  globalForPrisma.prisma ??
  new PrismaClient({
    // Only log non-sensitive errors and warnings.
    // We deliberately do NOT log queries to avoid leaking any data.
    log: ['error', 'warn'],
  }).$extends(withAccelerate());

// Optional: connect eagerly in Node.js runtime (not on edge)
if (typeof window === 'undefined') {
  prismaClient
    .$connect()
    .then(() => {
      if (process.env.NODE_ENV === 'development') {
        console.log('✅ Prisma (v7) connected successfully');
      }
    })
    .catch((error) => {
      console.error('❌ Prisma connection failed:', error.message);
    });
}

// Graceful shutdown in Node.js
if (typeof process !== 'undefined' && process.on) {
  process.on('beforeExit', async () => {
    await prismaClient.$disconnect();
  });
}

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prismaClient;
}

export default prismaClient;