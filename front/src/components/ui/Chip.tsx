import type { TipoChip } from '../../data/presentacion';

const TEXTO: Record<TipoChip, string> = {
  nuevo: 'Nuevo',
  'mas-vendido': 'Más vendido',
  ultimas: 'Últimas unidades',
};

// Nuevo: salvia · Más vendido: rosa pastel · Últimas unidades: rosa viejo. Texto siempre en verde oliva.
export function Chip({ tipo, className = '' }: { tipo: TipoChip; className?: string }) {
  return <span className={`chip chip--${tipo} ${className}`.trim()}>{TEXTO[tipo]}</span>;
}
