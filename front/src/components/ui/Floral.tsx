// Florales de línea de la marca. Decorativos: detrás del contenido o al costado, nunca encima de texto.
// La home usa solo la rama del bloque final (la flor de la esquina se sacó del hero).
const ARCHIVO = {
  rama: '05_rama_con_flores_blanco.svg',
} as const;

export function Floral({ tipo, className = '' }: { tipo: keyof typeof ARCHIVO; className?: string }) {
  return <img className={`floral floral--${tipo} ${className}`.trim()} src={`/img/florales/${ARCHIVO[tipo]}`} alt="" aria-hidden="true" decoding="async" loading="lazy" />;
}
