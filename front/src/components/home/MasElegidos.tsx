import { useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { enlace } from '../../lib/ruta';
import { CarouselArrows } from '../ui/CarouselArrows';
import { Icono } from '../ui/Icono';
import { ProductCard } from '../ui/ProductCard';
import { consultaHome } from '../../lib/consultas';

// Banda marrón hojal con las tarjetas en carrusel (scroll-snap; en el celular se desliza con el dedo).
export function MasElegidos() {
  const { data, isPending, isError, refetch } = useQuery(consultaHome);
  const pista = useRef<HTMLUListElement>(null);
  const carteras = data?.data ?? [];

  return (
    <section id="mas-elegidos" className="banda-productos" aria-labelledby="mas-elegidos-titulo">
      <div className="banda-productos__cabecera">
        {/* TODO: etiqueta de ejemplo. */}
        <p className="etiqueta banda-productos__etiqueta">Nueva colección</p>
        <h2 id="mas-elegidos-titulo" className="titulo-h2">
          Los más elegidos
        </h2>
        <a className="enlace-mayus" href={enlace.coleccion()}>
          Ver todos <Icono nombre="flecha-der" />
        </a>
      </div>

      {isError ? (
        <div className="banda-productos__aviso">
          <p>No pudimos cargar los productos.</p>
          <button type="button" className="boton boton--claro" onClick={() => refetch()}>
            <span>Reintentar</span>
          </button>
        </div>
      ) : (
        <div className="carrusel">
          <ul ref={pista} className="carrusel__pista" aria-label="Los más elegidos: deslizá para ver más">
            {isPending
              ? Array.from({ length: 4 }, (_, i) => (
                  <li key={i}>
                    <div className="esqueleto esqueleto--tarjeta" aria-hidden="true" />
                  </li>
                ))
              : carteras.map((c, i) => (
                  <li key={c.id}>
                    <ProductCard cartera={c} indice={i} />
                  </li>
                ))}
          </ul>
          {carteras.length > 1 && <CarouselArrows pista={pista} etiqueta="Los más elegidos" className="carrusel__flechas" />}
        </div>
      )}
    </section>
  );
}
