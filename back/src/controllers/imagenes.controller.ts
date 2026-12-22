import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';
import { env } from '../config/env.js';
import { HttpError } from '../lib/http-error.js';

const EXTENSION: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
};

// Recibe la foto cruda (el panel ya la achica y la pasa a webp) y la sube a Supabase Storage.
// Devuelve la URL pública, que es la que se guarda en `imagenes` de la cartera.
export async function subirImagen(req: Request, res: Response) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new HttpError(503, 'Subida de fotos deshabilitada: faltan SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY');
  }

  const tipo = req.get('content-type')?.split(';')[0].trim() ?? '';
  const extension = EXTENSION[tipo];
  if (!extension) throw new HttpError(415, 'La foto tiene que ser webp, jpg o png');

  if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
    throw new HttpError(400, 'No llegó ninguna foto');
  }

  const ruta = `${new Date().getFullYear()}/${randomUUID()}.${extension}`;
  const base = env.SUPABASE_URL.replace(/\/$/, '');

  const respuesta = await fetch(`${base}/storage/v1/object/${env.SUPABASE_BUCKET}/${ruta}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      'Content-Type': tipo,
      'Cache-Control': 'max-age=31536000',
    },
    body: new Uint8Array(req.body),
  });

  if (!respuesta.ok) {
    console.error('Supabase Storage', respuesta.status, await respuesta.text());
    throw new HttpError(502, 'No se pudo guardar la foto. Probá de nuevo en un rato.');
  }

  res.status(201).json({ data: { url: `${base}/storage/v1/object/public/${env.SUPABASE_BUCKET}/${ruta}` } });
}
