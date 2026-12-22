import type { RefObject } from 'react';
import { Icono } from './Icono';

// Flechas circulares que desplazan un carrusel con scroll-snap (una tarjeta por clic).
export function CarouselArrows({ pista, etiqueta, className = '' }: { pista: RefObject<HTMLElement | null>; etiqueta: string; className?: string }) {
  const mover = (sentido: 1 | -1) => {
    const el = pista.current;
    if (!el) return;
    const item = el.firstElementChild as HTMLElement | null;
    const paso = item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || '0') : el.clientWidth;
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: paso * sentido, behavior: reducir ? 'auto' : 'smooth' });
  };

  return (
    <div className={`flechas ${className}`.trim()}>
      <button type="button" className="flechas__boton" onClick={() => mover(-1)} aria-label={`${etiqueta}: anterior`}>
        <Icono nombre="flecha-izq" />
      </button>
      <button type="button" className="flechas__boton" onClick={() => mover(1)} aria-label={`${etiqueta}: siguiente`}>
        <Icono nombre="flecha-der" />
      </button>
    </div>
  );
}
