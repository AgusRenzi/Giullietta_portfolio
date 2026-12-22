import { prisma } from '../src/lib/prisma.js';

// Catálogo inicial de ejemplo, con precios inventados. Las fotos viven en el front (public/img/carteras).
// Stock, descripción y material quedan vacíos: se cargan desde el panel (#/admin).
// Volver a correr el seed no pisa lo que ya se editó en el panel: solo agrega lo que falte
// (también el precio, si la cartera todavía no tiene).

const categorias = [
  { nombre: 'Bandoleras', slug: 'bandoleras' },
  { nombre: 'Riñoneras', slug: 'rinoneras' },
  { nombre: 'Mochilas', slug: 'mochilas' },
  { nombre: 'Clutches', slug: 'clutches' },
  { nombre: 'Billeteras', slug: 'billeteras' },
];

const fotos = (slug: string, cantidad: number) =>
  Array.from({ length: cantidad }, (_, i) => `/img/carteras/${slug}/${i + 1}.webp`);

const carteras = [
  { nombre: 'Alta Negra', slug: 'alta-negra', precio: 30000, categoria: 'bandoleras', colores: ['Negro'], fotos: 2 },
  { nombre: 'Alta Nude', slug: 'alta-nude', precio: 30000, categoria: 'bandoleras', colores: ['Nude'], fotos: 3, destacada: true },
  { nombre: 'Ampia Negra', slug: 'ampia-negra', precio: 52000, categoria: 'bandoleras', colores: ['Negro'], fotos: 3 },
  { nombre: 'Doppia Negra placa crema', slug: 'doppia-negra-placa-crema', precio: 47000, categoria: 'bandoleras', colores: ['Negro'], fotos: 4, destacada: true },
  { nombre: 'Doppia Negra placa negra', slug: 'doppia-negra-placa-negra', precio: 47000, categoria: 'bandoleras', colores: ['Negro'], fotos: 3 },
  { nombre: 'Notte Brillosa', slug: 'notte-brillosa', precio: 30000, categoria: 'bandoleras', colores: ['Negro brilloso'], fotos: 3 },
  { nombre: 'Notte Negra', slug: 'notte-negra', precio: 30000, categoria: 'bandoleras', colores: ['Negro'], fotos: 7, destacada: true },
  { nombre: 'Cuore Rosa Viejo', slug: 'cuore-rosa-viejo', precio: 30000, categoria: 'rinoneras', colores: ['Rosa viejo'], fotos: 2, destacada: true },
  { nombre: 'Tasca Negra', slug: 'tasca-negra', precio: 34000, categoria: 'rinoneras', colores: ['Negro'], fotos: 4 },
  { nombre: 'Tasca Nude', slug: 'tasca-nude', precio: 34000, categoria: 'rinoneras', colores: ['Nude'], fotos: 4, destacada: true },
  { nombre: 'Fiore Nude', slug: 'fiore-nude', precio: 56000, categoria: 'mochilas', colores: ['Nude'], fotos: 3 },
  { nombre: 'Viaggio Negra placa crema', slug: 'viaggio-negra-placa-crema', precio: 56000, categoria: 'mochilas', colores: ['Negro'], fotos: 4, destacada: true },
  { nombre: 'Viaggio Negra placa negra', slug: 'viaggio-negra-placa-negra', precio: 56000, categoria: 'mochilas', colores: ['Negro'], fotos: 3 },
  { nombre: 'Velluto Negra', slug: 'velluto-negra', precio: 21000, categoria: 'clutches', colores: ['Negro'], fotos: 5 },
  { nombre: 'Moneta Negra', slug: 'moneta-negra', precio: 30000, categoria: 'billeteras', colores: ['Negro'], fotos: 3 },
  { nombre: 'Moneta Negra brillosa', slug: 'moneta-negra-brillosa', precio: 30000, categoria: 'billeteras', colores: ['Negro brilloso'], fotos: 3 },
  { nombre: 'Moneta Negra con escamas', slug: 'moneta-negra-con-escamas', precio: 30000, categoria: 'billeteras', colores: ['Negro'], fotos: 3 },
  { nombre: 'Moneta Nude', slug: 'moneta-nude', precio: 30000, categoria: 'billeteras', colores: ['Nude'], fotos: 1 },
];

async function main() {
  for (const categoria of categorias) {
    await prisma.categoria.upsert({ where: { slug: categoria.slug }, update: {}, create: categoria });
  }

  for (const { categoria, fotos: cantidad, ...cartera } of carteras) {
    const imagenes = fotos(cartera.slug, cantidad);
    await prisma.cartera.upsert({
      where: { slug: cartera.slug },
      update: {},
      create: {
        ...cartera,
        imagenes,
        imagenUrl: imagenes[0],
        categoria: { connect: { slug: categoria } },
      },
    });
    // Las que ya existían sin precio lo reciben; si ya tienen uno, no se toca.
    await prisma.cartera.updateMany({ where: { slug: cartera.slug, precio: null }, data: { precio: cartera.precio } });
  }

  console.log(`Seed listo: ${categorias.length} categorías, ${carteras.length} carteras.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
