import type { NextFunction, Request, Response } from 'express';
import { ZodError, z } from 'zod';
import { Prisma } from '../generated/prisma/client.js';
import { HttpError } from '../lib/http-error.js';

const ERRORES_PRISMA: Record<string, { status: number; error: string }> = {
  P2002: { status: 409, error: 'Ya existe una con ese nombre. Probá con otro.' },
  P2003: { status: 400, error: 'La categoría indicada no existe' },
  P2025: { status: 404, error: 'Recurso no encontrado' },
};

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  // Los errores nunca se cachean en la CDN.
  res.removeHeader('Cache-Control');

  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Datos inválidos', detalles: z.flattenError(err) });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && ERRORES_PRISMA[err.code]) {
    const { status, error } = ERRORES_PRISMA[err.code];
    res.status(status).json({ error });
    return;
  }

  // Foto o JSON más pesados que el límite.
  if (typeof err === 'object' && err !== null && 'type' in err && err.type === 'entity.too.large') {
    res.status(413).json({ error: 'El archivo es demasiado pesado' });
    return;
  }

  // JSON mal formado en el body.
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'JSON inválido' });
    return;
  }

  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
