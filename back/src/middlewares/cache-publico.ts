import type { NextFunction, Request, Response } from 'express';

// Deja que la CDN de Vercel cachee las lecturas públicas: 60 s frescas, hasta 5 min sirviendo la versión anterior mientras revalida.
export function cachePublico(req: Request, res: Response, next: NextFunction) {
  if (req.method === 'GET') {
    res.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  }
  next();
}
