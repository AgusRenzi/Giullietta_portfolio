import { useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { obtenerCartera, type CarteraDetalle } from '../../lib/api';
import { consultaTodas } from '../../lib/consultas';
import { formatearPrecio, mensajeCartera, whatsappUrl } from '../../lib/contacto';
import { enlace } from '../../lib/ruta';
import { ROTACION_TARJETAS, chipDe, iconoDe, tieneFoto } from '../../data/presentacion';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { ColorDots } from '../ui/ColorDots';
import { Foto } from '../ui/Foto';
import { Icono } from '../ui/Icono';
import { ProductCard } from '../ui/ProductCard';

export function Ficha({ slug }: { slug: string }) {
  const { data: cartera, isPending, isError, refetch } = useQuery({ queryKey: ['cartera', slug], queryFn: () => obtenerCartera(slug) });
  const todas = useQuery(consultaTodas).data?.data ?? [];

  if (isPending) return <div className="ficha ficha--cargando" aria-busy="true" />;
  if (isError)
    return (
      <section className="seccion ficha-aviso">
        <p>No pudimos cargar el producto.</p>
        <Button onClick={() => refetch()} flecha={false}>
          Reintentar
        </Button>
      </section>
    );
  if (!cartera)
    return (
      <section className="seccion ficha-aviso">
        <h1 className="titulo-h2">No encontramos ese modelo</h1>
        <Button href={enlace.coleccion()}>Ver la colección</Button>
      </section>
    );

  const parecidas = [...todas.filter((c) => c.id !== cartera.id)]
    .sort((a, b) => Number(b.categoria?.slug === cartera.categoria?.slug) - Number(a.categoria?.slug === cartera.categoria?.slug))
    .slice(0, 4);

  return (
    <>
      <DetalleProducto key={cartera.id} cartera={cartera} />
      {parecidas.length > 0 && (
        <section className="seccion parecidas" aria-labelledby="parecidas-titulo">
          <div className="parecidas__cabecera">
            <h2 id="parecidas-titulo" className="titulo-h2">
              También te puede gustar
            </h2>
            <a className="enlace-mayus" href={enlace.coleccion()}>
              Ver todos <Icono nombre="flecha-der" />
            </a>
          </div>
          <ul className="carrusel__pista parecidas__grilla" aria-label="También te puede gustar: deslizá para ver más">
            {parecidas.map((c, i) => (
              <li key={c.id}>
                <ProductCard cartera={c} indice={i} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function DetalleProducto({ cartera }: { cartera: CarteraDetalle }) {
  const [color, setColor] = useState(cartera.colores[0]);
  const [vista, setVista] = useState(0);
  const pista = useRef<HTMLDivElement>(null);
  const chip = chipDe(cartera);
  const precio = cartera.precioOferta ?? cartera.precio;
  const icono = iconoDe(cartera.categoria?.slug);

  // Todas las fotos cargadas, en el orden del panel. Sin fotos, un recuadro de color con el ícono.
  const fotos = cartera.imagenes.filter(tieneFoto);
  const vistas = (fotos.length > 0 ? fotos : ['']).map((src) => ({ src, acento: ROTACION_TARJETAS[0] }));
  const datos = [
    { titulo: 'Material', valor: cartera.material },
    { titulo: 'Medidas', valor: cartera.medidas },
  ].filter((d) => d.valor);

  const irA = (i: number) => {
    const destino = (i + vistas.length) % vistas.length;
    setVista(destino);
    const el = pista.current;
    if (el) el.scrollTo({ left: el.clientWidth * destino, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  return (
    <section className="ficha" aria-labelledby="ficha-titulo">
      <div className="ficha__info">
        <nav className="migas" aria-label="Ruta">
          <a href={enlace.inicio}>Inicio</a> /{' '}
          {cartera.categoria && (
            <>
              <a href={enlace.coleccion(cartera.categoria.slug)}>{cartera.categoria.nombre}</a> /{' '}
            </>
          )}
          <span aria-current="page">{cartera.nombre}</span>
        </nav>
        {chip && <Chip tipo={chip} />}
        <h1 id="ficha-titulo" className="ficha__nombre">
          {cartera.nombre}
        </h1>
        {precio && (
          <p className="ficha__precio">
            {cartera.precioOferta != null && cartera.precio != null && <del aria-label={`Antes ${formatearPrecio(cartera.precio)}`}>{formatearPrecio(cartera.precio)}</del>}
            <span>{formatearPrecio(precio)}</span>
          </p>
        )}
        {cartera.descripcion && <p className="ficha__descripcion">{cartera.descripcion}</p>}

        {cartera.colores.length > 0 && (
          <div className="ficha__colores">
            <p className="etiqueta">
              Color{color && <> · {color}</>}
            </p>
            <ColorDots colores={cartera.colores} nombre={`color-${cartera.id}`} elegido={color} onElegir={setColor} />
          </div>
        )}

        {cartera.stock != null && (
          <p className="ficha__stock">
            {cartera.stock === 0 ? 'Sin stock por ahora: escribinos y te avisamos.' : cartera.stock <= 3 ? `Quedan ${cartera.stock}` : 'Disponible'}
          </p>
        )}

        <div className="ficha__acciones">
          <Button href={whatsappUrl(mensajeCartera(cartera.nombre, color))} target="_blank" rel="noreferrer">
            {cartera.stock === 0 ? 'Avisame cuando vuelva' : 'Consultar por WhatsApp'}
          </Button>
          {/* TODO: corazón decorativo; todavía no hay lógica de favoritos. */}
          <span className="ficha__corazon" aria-hidden="true">
            <Icono nombre="corazon" />
          </span>
        </div>

        {datos.length > 0 && (
          <dl className="ficha__datos">
            {datos.map((d) => (
              <div key={d.titulo}>
                <dt className="etiqueta">{d.titulo}</dt>
                <dd>{d.valor}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="ficha__galeria">
        <div
          ref={pista}
          className="ficha__vistas"
          onScroll={(e) => {
            const el = e.currentTarget;
            const i = Math.round(el.scrollLeft / el.clientWidth);
            if (i !== vista) setVista(i);
          }}
        >
          {vistas.map((v, i) => (
            <Foto
              key={i}
              src={v.src}
              alt={vistas.length > 1 ? `${cartera.nombre}, vista ${i + 1} de ${vistas.length}` : cartera.nombre}
              acento={v.acento}
              icono={icono}
              forma="arco"
              ajuste="contenida"
              carga={i === 0 ? 'eager' : 'lazy'}
              className="ficha__foto"
            />
          ))}
        </div>
        {vistas.length > 1 && (
          <>
            <div className="ficha__paginado">
              <button type="button" onClick={() => irA(vista - 1)} aria-label="Vista anterior">
                <Icono nombre="flecha-izq" />
              </button>
              <span aria-live="polite">
                {vista + 1} / {vistas.length}
              </span>
              <button type="button" onClick={() => irA(vista + 1)} aria-label="Vista siguiente">
                <Icono nombre="flecha-der" />
              </button>
            </div>
            <div className="ficha__miniaturas" role="group" aria-label="Vistas">
              {vistas.map((v, i) => (
                <button key={i} type="button" className="ficha__miniatura" aria-pressed={i === vista} aria-label={`Vista ${i + 1}`} onClick={() => irA(i)}>
                  <Foto src={v.src} alt="" acento={v.acento} icono={icono} forma="recuadro" ajuste="contenida" etiqueta={false} decorativo />
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
