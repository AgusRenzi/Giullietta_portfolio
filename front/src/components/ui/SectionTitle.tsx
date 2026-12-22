import type { ReactNode } from 'react';
import { revelar } from '../../hooks/useRevelar';

// Patrón de títulos de sección: acento corto en Parisienne + título en Cormorant.
interface Props {
  id: string;
  acento?: string;
  children: ReactNode;
  nivel?: 1 | 2;
  alineado?: 'centro' | 'izquierda';
  tono?: 'claro' | 'oscuro';
  className?: string;
}

export function SectionTitle({ id, acento, children, nivel = 2, alineado = 'centro', tono = 'oscuro', className = '' }: Props) {
  const Titulo = nivel === 1 ? 'h1' : 'h2';
  return (
    <div ref={revelar} className={`titulo-seccion titulo-seccion--${alineado} titulo-seccion--${tono} ${className}`.trim()}>
      {acento && (
        <p className="acento" aria-hidden="true">
          {acento}
        </p>
      )}
      <Titulo id={id} className={nivel === 1 ? 'titulo-hero' : 'titulo-h2'}>
        {acento && <span className="solo-lector">{acento}: </span>}
        {children}
      </Titulo>
    </div>
  );
}
