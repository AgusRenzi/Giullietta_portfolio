import { timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { HttpError } from '../lib/http-error.js';

function sonIguales(a: string, b: string) {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
}

// Freno a quien prueba claves: después de 8 intentos fallidos, 15 minutos sin poder probar.
// Vive en memoria de cada instancia (en Vercel puede haber varias): frena los intentos en serie, no es un candado absoluto.
const MAX_FALLOS = 8;
const VENTANA_MS = 15 * 60 * 1000;
const fallos = new Map<string, { cantidad: number; desde: number }>();

function origen(req: Request) {
  return req.get('x-real-ip') ?? req.get('x-forwarded-for')?.split(',')[0].trim() ?? req.ip ?? 'desconocido';
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  // Nada del panel se guarda en caché (ni en la CDN ni en el navegador).
  res.set('Cache-Control', 'private, no-store');

  if (!env.ADMIN_API_KEY) {
    throw new HttpError(503, 'Administración deshabilitada: falta ADMIN_API_KEY');
  }

  const ip = origen(req);
  const ahora = Date.now();
  const registro = fallos.get(ip);
  if (registro && ahora - registro.desde > VENTANA_MS) fallos.delete(ip);
  const actual = fallos.get(ip);
  if (actual && actual.cantidad >= MAX_FALLOS) {
    throw new HttpError(429, 'Demasiados intentos con una clave incorrecta. Esperá 15 minutos y probá de nuevo.');
  }

  const apiKey = req.get('x-api-key');
  if (!apiKey || !sonIguales(apiKey, env.ADMIN_API_KEY)) {
    fallos.set(ip, { cantidad: (actual?.cantidad ?? 0) + 1, desde: actual?.desde ?? ahora });
    if (fallos.size > 5000) fallos.clear();
    throw new HttpError(401, 'API key inválida');
  }

  fallos.delete(ip);
  next();
}
