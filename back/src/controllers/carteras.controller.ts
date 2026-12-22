import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../lib/http-error.js';
import { aSlug } from '../lib/slug.js';
import type { Prisma } from '../generated/prisma/client.js';
import {
  actualizarCarteraBody,
  crearCarteraBody,
  idParams,
  listarCarterasQuery,
  slugParams,
} from '../schemas/cartera.schema.js';

// Las carteras sin precio ("Consultar precio") van al final cuando se ordena por precio.
const ORDEN: Record<string, Prisma.CarteraOrderByWithRelationInput[]> = {
  recientes: [{ destacada: 'desc' }, { createdAt: 'desc' }],
  precio_asc: [{ precio: { sort: 'asc', nulls: 'last' } }],
  precio_desc: [{ precio: { sort: 'desc', nulls: 'last' } }],
  nombre: [{ nombre: 'asc' }],
};

// Lo justo para pintar una tarjeta de la grilla.
const selectTarjeta = {
  id: true,
  nombre: true,
  slug: true,
  precio: true,
  precioOferta: true,
  imagenUrl: true,
  colores: true,
  destacada: true,
  etiqueta: true,
  stock: true,
  categoria: { select: { nombre: true, slug: true } },
} satisfies Prisma.CarteraSelect;

export async function listarCarteras(req: Request, res: Response) {
  const { page, limit, categoria, destacada, q, orden } = listarCarterasQuery.parse(req.query);

  const where: Prisma.CarteraWhereInput = {
    activa: true,
    ...(categoria && { categoria: { slug: categoria } }),
    ...(destacada !== undefined && { destacada }),
    ...(q && {
      OR: [
        { nombre: { contains: q, mode: 'insensitive' } },
        { descripcion: { contains: q, mode: 'insensitive' } },
      ],
    }),
  };

  const [total, data] = await Promise.all([
    prisma.cartera.count({ where }),
    prisma.cartera.findMany({
      where,
      orderBy: ORDEN[orden],
      skip: (page - 1) * limit,
      take: limit,
      select: selectTarjeta,
    }),
  ]);

  res.json({
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

export async function obtenerCartera(req: Request, res: Response) {
  const { slug } = slugParams.parse(req.params);

  const cartera = await prisma.cartera.findFirst({
    where: { slug, activa: true },
    include: { categoria: { select: { nombre: true, slug: true } } },
  });

  if (!cartera) throw new HttpError(404, 'Cartera no encontrada');

  res.json({ data: cartera });
}

// Panel: todas las carteras, también las ocultas, con todos sus datos.
export async function listarCarterasAdmin(_req: Request, res: Response) {
  const data = await prisma.cartera.findMany({
    orderBy: [{ createdAt: 'desc' }],
    include: { categoria: { select: { id: true, nombre: true, slug: true } } },
  });
  res.json({ data });
}

// "Alta Negra" -> "alta-negra"; si ya existe, "alta-negra-2", "alta-negra-3"…
async function slugLibre(base: string, excepto?: string) {
  const raiz = aSlug(base) || 'cartera';
  const usados = await prisma.cartera.findMany({
    where: { slug: { startsWith: raiz }, ...(excepto && { id: { not: excepto } }) },
    select: { slug: true },
  });
  const ocupados = new Set(usados.map((c) => c.slug));
  if (!ocupados.has(raiz)) return raiz;
  let n = 2;
  while (ocupados.has(`${raiz}-${n}`)) n++;
  return `${raiz}-${n}`;
}

export async function crearCartera(req: Request, res: Response) {
  const { slug, imagenes, ...resto } = crearCarteraBody.parse(req.body);
  const cartera = await prisma.cartera.create({
    data: {
      ...resto,
      slug: await slugLibre(slug ?? resto.nombre),
      imagenes: imagenes ?? [],
      imagenUrl: imagenes?.[0] ?? '',
    },
  });
  res.status(201).json({ data: cartera });
}

export async function actualizarCartera(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  const { slug, imagenes, ...resto } = actualizarCarteraBody.parse(req.body);

  const actual = await prisma.cartera.findUnique({
    where: { id },
    select: { precio: true, precioOferta: true },
  });
  if (!actual) throw new HttpError(404, 'Cartera no encontrada');

  // Los precios se validan con lo que queda guardado después del cambio.
  const precio = resto.precio === undefined ? actual.precio : resto.precio;
  const precioOferta = resto.precioOferta === undefined ? actual.precioOferta : resto.precioOferta;
  if (precioOferta != null && (precio == null || precioOferta >= precio)) {
    throw new HttpError(400, 'El precio de oferta tiene que ser menor que el precio (y necesita un precio cargado)');
  }

  // El slug no cambia al renombrar, así los links ya compartidos siguen andando.
  const cartera = await prisma.cartera.update({
    where: { id },
    data: {
      ...resto,
      ...(slug && { slug: await slugLibre(slug, id) }),
      ...(imagenes && { imagenes, imagenUrl: imagenes[0] ?? '' }),
    },
  });
  res.json({ data: cartera });
}

export async function eliminarCartera(req: Request, res: Response) {
  const { id } = idParams.parse(req.params);
  await prisma.cartera.delete({ where: { id } });
  res.status(204).end();
}
