import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  // Main Prisma schema entrypoint
  schema: 'prisma/schema.prisma',

  // Where migrations are stored (matches current layout)
  migrations: {
    path: 'prisma/migrations',
  },

  // Database URL for CLI commands (migrate, db push, etc.)
  datasource: {
    // In JS, use process.env directly instead of the env() helper
    url: process.env.DATABASE_URL,
  },
});

