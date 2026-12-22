import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { aSlug } from '../lib/slug.js';
import { HttpError } from '../lib/http-error.js';
import { crearCategoriaBody } from '../schemas/cartera.schema.js';

export async function listarCategorias(_req: Request, res: Response) {
  const categorias = await prisma.categoria.findMany({
    orderBy: { nombre: 'asc' },
    select: {
      id: true,
      nombre: true,
      slug: true,
      _count: { select: { carteras: { where: { activa: true } } } },
    },
  });

  res.json({
    data: categorias.map(({ _count, ...categoria }) => ({
      ...categoria,
      cantidad: _count.carteras,
    })),
  });
}

export async function crearCategoria(req: Request, res: Response) {
  const { nombre } = crearCategoriaBody.parse(req.body);
  const slug = aSlug(nombre);
  if (!slug) throw new HttpError(400, 'El nombre tiene que tener letras o números');

  const categoria = await prisma.categoria.create({ data: { nombre, slug } });
  res.status(201).json({ data: { ...categoria, cantidad: 0 } });
}
