import { enlace } from '../../lib/ruta';
import { iconoDe, type Acento } from '../../data/presentacion';
import { revelar } from '../../hooks/useRevelar';
import { Foto } from './Foto';
import { Icono } from './Icono';

// Recuadro de categoría: arco de color de acento, nombre en Cormorant y "Ver todo".
export function CategoryTile({ nombre, slug, acento, indice, imagen }: { nombre: string; slug: string; acento: Acento; indice: number; imagen?: string }) {
  return (
    <a className="categoria" href={enlace.coleccion(slug)} ref={revelar} style={{ '--i': indice } as React.CSSProperties}>
      <Foto src={imagen} alt={nombre} acento={acento} icono={iconoDe(slug)} forma="arco" ajuste="contenida" decorativo />
      <span className="categoria__pie">
        <span className="categoria__nombre">{nombre}</span>
        <span className="categoria__ver" aria-hidden="true">
          Ver todo <Icono nombre="flecha-der" />
        </span>
      </span>
    </a>
  );
}
