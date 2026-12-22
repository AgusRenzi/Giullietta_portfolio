import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Las migraciones van por la conexión directa (5432); el pooler de Supabase no las soporta.
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '',
  },
});
