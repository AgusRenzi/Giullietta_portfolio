import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
  // Orígenes permitidos para CORS, separados por coma.
  CORS_ORIGIN: z
    .string()
    .default('http://localhost:5173')
    .transform((value) => value.split(',').map((origin) => origin.trim()).filter(Boolean)),
  // Si no está definida, las rutas de administración quedan deshabilitadas.
  ADMIN_API_KEY: z.string().min(12, 'ADMIN_API_KEY debe tener al menos 12 caracteres').optional(),
  // Fotos que sube el panel: Supabase Storage. Sin estas dos, la subida queda deshabilitada.
  SUPABASE_URL: z.url().optional().or(z.literal('').transform(() => undefined)),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(20).optional().or(z.literal('').transform(() => undefined)),
  // Bucket público donde se guardan las fotos.
  SUPABASE_BUCKET: z.string().min(1).default('carteras'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Variables de entorno inválidas:', z.flattenError(parsed.error).fieldErrors);
  throw new Error('Variables de entorno inválidas');
}

export const env = parsed.data;
