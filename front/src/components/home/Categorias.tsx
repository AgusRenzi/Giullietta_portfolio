import { useQuery } from '@tanstack/react-query';
import { listarCategorias } from '../../lib/api';
import { consultaTodas } from '../../lib/consultas';
import { ROTACION_CATEGORIAS } from '../../data/presentacion';
import { CategoryTile } from '../ui/CategoryTile';
import { SectionTitle } from '../ui/SectionTitle';

// Categorías en arcos, cada una con un acento distinto y la foto de su primera cartera (las destacadas van primero).
export function Categorias() {
  const { data, isError } = useQuery({ queryKey: ['categorias'], queryFn: listarCategorias });
  const carteras = useQuery(consultaTodas).data?.data ?? [];
  const categorias = (data ?? []).filter((c) => c.cantidad > 0);
  const fotoDe = (slug: string) => carteras.find((c) => c.categoria?.slug === slug && c.imagenUrl)?.imagenUrl;

  return (
    <section id="categorias" className="seccion categorias" aria-labelledby="categorias-titulo">
      <SectionTitle id="categorias-titulo" acento="elegí tu estilo">
        Nuestras categorías
      </SectionTitle>
      {isError ? (
        <p className="seccion__aviso">No pudimos cargar las categorías.</p>
      ) : (
        <div className="categorias__grilla" data-cantidad={categorias.length || 4}>
          {data
            ? categorias.map((c, i) => (
                <CategoryTile key={c.slug} nombre={c.nombre} slug={c.slug} acento={ROTACION_CATEGORIAS[i % ROTACION_CATEGORIAS.length]} indice={i} imagen={fotoDe(c.slug)} />
              ))
            : Array.from({ length: 4 }, (_, i) => <div key={i} className="esqueleto esqueleto--arco" aria-hidden="true" />)}
        </div>
      )}
    </section>
  );
}
