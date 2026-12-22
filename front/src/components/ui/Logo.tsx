// El logo de Giulietta está dibujado a mano: siempre el SVG oficial, nunca una fuente.
// dusty_rose sobre fondos claros · crema sobre dusty rose u oliva · nude solo para el logo gigante del hero.
type Tono = 'dusty_rose' | 'crema' | 'nude';

export function Logo({ tono = 'dusty_rose', className = '', decorativo = false }: { tono?: Tono; className?: string; decorativo?: boolean }) {
  return (
    <img
      className={`logo ${className}`.trim()}
      src={`/img/marca/Giulietta_logo_${tono}.svg`}
      alt={decorativo ? '' : 'Giulietta'}
      width="2463"
      height="497"
      decoding="async"
    />
  );
}
