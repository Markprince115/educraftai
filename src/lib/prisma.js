import { PrismaClient } from '@/generated/prisma';
import { withAccelerate } from '@prisma/extension-accelerate';

const globalForPrisma = global;

// Create Prisma Client with Accelerate extension
const prismaClient = new PrismaClient({
  log: process.env.NODE_ENV === 'development' 
    ? ['query', 'error', 'warn'] 
    : ['error'],
}).$extends(withAccelerate());

// Database connection check
async function connectDatabase() {
  try {
    await prismaClient.$connect();
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ Database connected successfully');
    }
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    // Don't expose sensitive connection details
    throw new Error('Database connection failed');
  }
}

// Connect on module load (only in Node.js runtime, not edge)
if (typeof window === 'undefined') {
  connectDatabase().catch((error) => {
    if (process.env.NODE_ENV === 'development') {
      console.error('Failed to connect to database:', error.message);
    }
  });
}

// Graceful shutdown
if (typeof process !== 'undefined') {
  process.on('beforeExit', async () => {
    await prismaClient.$disconnect();
  });
}

const prisma = globalForPrisma.prisma || prismaClient;

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;