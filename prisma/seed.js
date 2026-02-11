// prisma seed.js
import {PrismaClient, Prisma} from '../src/generated/prisma/client';
import {PrismaPg} from '@prisma/adapter-pg';

const prisma = new PrismaClient({
    adapter: PrismaPg(),
});