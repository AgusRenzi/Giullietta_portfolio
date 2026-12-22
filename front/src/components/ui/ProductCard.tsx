import type { Cartera } from '../../lib/api';
import { formatearPrecio, mensajeCartera, whatsappUrl } from '../../lib/contacto';
import { enlace } from '../../lib/ruta';
import { acentoTarjeta, chipDe, iconoDe } from '../../data/presentacion';
import { revelar } from '../../hooks/useRevelar';
import { Button } from './Button';
import { Chip } from './Chip';
import { ColorDots } from './ColorDots';
import { Foto } from './Foto';
import { Icono } from './Icono';

// Tarjeta de producto: foto con fondo de acento (rota), chip, corazón, nombre, precio, puntos de color y "Consultar".
export function ProductCard({ cartera, indice }: { cartera: Cartera; indice: number }) {
  const chip = chipDe(cartera);
  const enOferta = cartera.precioOferta != null;
  const precio = cartera.precioOferta ?? cartera.precio;

  return (
    <article className="tarjeta" ref={revelar} style={{ '--i': indice % 4 } as React.CSSProperties}>
      <a className="tarjeta__enlace" href={enlace.producto(cartera.slug)}>
        <div className="tarjeta__media">
          <Foto src={cartera.imagenUrl} alt={cartera.nombre} acento={acentoTarjeta(indice)} icono={iconoDe(cartera.categoria?.slug)} forma="tarjeta" ajuste="contenida" decorativo />
          {chip && <Chip tipo={chip} className="tarjeta__chip" />}
          {/* TODO: corazón decorativo; todavía no hay lógica de favoritos. */}
          <span className="tarjeta__corazon" aria-hidden="true">
            <Icono nombre="corazon" />
          </span>
        </div>
        <h3 className="tarjeta__nombre">{cartera.nombre}</h3>
      </a>
      <div className="tarjeta__fila">
        <p className="tarjeta__precio">
          {precio && (
            <>
              {enOferta && cartera.precio != null && <del aria-label={`Antes ${formatearPrecio(cartera.precio)}`}>{formatearPrecio(cartera.precio)}</del>}
              <span>{formatearPrecio(precio)}</span>
            </>
          )}
        </p>
        <ColorDots colores={cartera.colores} />
      </div>
      <Button
        variante="borde"
        bloque
        href={whatsappUrl(mensajeCartera(cartera.nombre))}
        target="_blank"
        rel="noreferrer"
        aria-label={`Consultar por WhatsApp por la ${cartera.nombre}`}
      >
        {cartera.stock === 0 ? 'Avisame cuando vuelva' : 'Consultar'}
      </Button>
    </article>
  );
}
