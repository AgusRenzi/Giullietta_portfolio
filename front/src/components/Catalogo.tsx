import { useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { listarCarteras, listarCategorias, type Cartera, type Categoria, type Orden } from '../lib/api';
import { useEsCelu } from '../hooks/useEsCelu';
import { enlace } from '../lib/ruta';
import { ProductCard } from './ui/ProductCard';
import { SectionTitle } from './ui/SectionTitle';

const POR_PAGINA = 9;
// En el celular se traen todas juntas y se agrupan por categoría.
const TOPE_CELU = 48;

const ORDENES: { valor: Orden; texto: string }[] = [
  { valor: 'recientes', texto: 'Destacadas primero' },
  { valor: 'precio_asc', texto: 'Menor precio' },
  { valor: 'precio_desc', texto: 'Mayor precio' },
  { valor: 'nombre', texto: 'Nombre' },
];

// Vista #/coleccion(/:categoria). La categoría elegida vive en la URL.
export function Catalogo({ categoria }: { categoria?: string }) {
  const esCelu = useEsCelu();
  const categorias = useQuery({ queryKey: ['categorias'], queryFn: listarCategorias });
  const actual = categorias.data?.find((c) => c.slug === categoria);

  return (
    <section id="carteras" className="seccion catalogo" aria-labelledby="catalogo-titulo">
      <nav className="migas" aria-label="Ruta">
        <a href={enlace.inicio}>Inicio</a> / {actual ? <><a href={enlace.coleccion()}>Colección</a> / <span>{actual.nombre}</span></> : <span>Colección</span>}
      </nav>
      <SectionTitle id="catalogo-titulo" acento="elegí tu estilo" alineado="izquierda">
        {actual?.nombre ?? 'La colección'}
      </SectionTitle>
      {esCelu ? (
        <CarruselesPorCategoria categorias={categoria ? categorias.data?.filter((c) => c.slug === categoria) : categorias.data} />
      ) : (
        <GrillaConFiltros categorias={categorias.data} categoria={categoria} />
      )}
    </section>
  );
}

function GrillaConFiltros({ categorias, categoria }: { categorias?: Categoria[]; categoria?: string }) {
  const setCategoria = (slug?: string) => {
    window.location.hash = enlace.coleccion(slug);
  };
  const [orden, setOrden] = useState<Orden>('recientes');

  const carteras = useInfiniteQuery({
    queryKey: ['carteras', categoria, orden],
    queryFn: ({ pageParam }) => listarCarteras({ page: pageParam, limit: POR_PAGINA, categoria, orden }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
  });

  const lista = carteras.data?.pages.flatMap((pagina) => pagina.data) ?? [];
  const total = carteras.data?.pages[0]?.meta.total;

  return (
    <>
      <div className="catalogo__controles">
        <div className="filtros" role="group" aria-label="Filtrar por tipo">
          <button type="button" aria-pressed={!categoria} onClick={() => setCategoria(undefined)}>
            Todas
          </button>
          {categorias?.map((c) => (
            <button key={c.slug} type="button" aria-pressed={categoria === c.slug} onClick={() => setCategoria(c.slug)}>
              {c.nombre}
            </button>
          ))}
        </div>

        <label className="orden">
          Ordenar
          <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
            {ORDENES.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.texto}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="catalogo__estado" aria-live="polite">
        {carteras.isPending ? 'Cargando…' : total !== undefined && `${total} ${total === 1 ? 'modelo' : 'modelos'}`}
      </p>

      {carteras.isError ? (
        <Aviso texto="No pudimos cargar la colección. Revisá tu conexión y probá de nuevo." accion="Reintentar" onClick={() => carteras.refetch()} />
      ) : carteras.isPending ? (
        <div className="grilla" aria-hidden="true">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="esqueleto esqueleto--tarjeta" />
          ))}
        </div>
      ) : lista.length === 0 ? (
        <Aviso texto="Todavía no hay modelos en esta categoría." accion="Ver todas" onClick={() => setCategoria(undefined)} />
      ) : (
        <div className="grilla">
          {lista.map((cartera, i) => (
            <ProductCard key={cartera.id} cartera={cartera} indice={i} />
          ))}
        </div>
      )}

      {carteras.hasNextPage && (
        <button
          type="button"
          className="boton boton--borde catalogo__mas"
          onClick={() => carteras.fetchNextPage()}
          disabled={carteras.isFetchingNextPage}
        >
          <span>{carteras.isFetchingNextPage ? 'Cargando…' : 'Ver más'}</span>
        </button>
      )}
    </>
  );
}

function CarruselesPorCategoria({ categorias }: { categorias?: Categoria[] }) {
  const carteras = useQuery({
    queryKey: ['carteras-celu'],
    queryFn: () => listarCarteras({ page: 1, limit: TOPE_CELU, orden: 'recientes' }),
  });

  if (carteras.isError) {
    return <Aviso texto="No pudimos cargar la colección. Revisá tu conexión y probá de nuevo." accion="Reintentar" onClick={() => carteras.refetch()} />;
  }

  if (carteras.isPending || !categorias) {
    return (
      <div className="carrusel__pista" aria-hidden="true">
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="esqueleto esqueleto--tarjeta" />
        ))}
      </div>
    );
  }

  const grupos = categorias
    .map((c) => ({ ...c, items: carteras.data.data.filter((x: Cartera) => x.categoria?.slug === c.slug) }))
    .filter((g) => g.items.length > 0);

  if (grupos.length === 0) return <p className="catalogo__estado">Todavía no hay modelos cargados.</p>;

  return (
    <div className="carruseles">
      {grupos.map((g) => (
        <section key={g.slug} className="fila" aria-labelledby={`fila-${g.slug}`}>
          <div className="fila__cabecera">
            <h3 id={`fila-${g.slug}`}>{g.nombre}</h3>
            <p>{g.items.length === 1 ? '1 modelo' : `${g.items.length} modelos`}</p>
          </div>
          <ul className={g.items.length === 1 ? 'carrusel__pista carrusel__pista--uno' : 'carrusel__pista'} aria-label={`${g.nombre}: deslizá para ver más`}>
            {g.items.map((cartera, i) => (
              <li key={cartera.id}>
                <ProductCard cartera={cartera} indice={i} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Aviso({ texto, accion, onClick }: { texto: string; accion: string; onClick: () => void }) {
  return (
    <div className="catalogo__aviso">
      <p>{texto}</p>
      <button type="button" className="boton boton--principal" onClick={onClick}>
        <span>{accion}</span>
      </button>
    </div>
  );
}
