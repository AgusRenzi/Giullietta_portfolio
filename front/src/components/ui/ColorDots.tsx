import { muestraDe } from '../../data/presentacion';

interface Props {
  colores: string[];
  // Con nombre y onElegir, los puntos se pueden elegir (ficha). Sin ellos, solo muestran (tarjeta).
  nombre?: string;
  elegido?: string;
  onElegir?: (color: string) => void;
  className?: string;
}

export function ColorDots({ colores, nombre, elegido, onElegir, className = '' }: Props) {
  if (colores.length === 0) return null;

  if (!nombre || !onElegir) {
    return (
      <span className={`puntos ${className}`.trim()} role="img" aria-label={`Colores: ${colores.join(', ')}`}>
        {colores.map((c) => (
          <span key={c} className="puntos__punto" style={{ background: muestraDe(c) }} />
        ))}
      </span>
    );
  }

  return (
    <div className={`puntos puntos--elegibles ${className}`.trim()} role="radiogroup" aria-label="Color">
      {colores.map((c) => (
        <label key={c} className="puntos__opcion" title={c}>
          <input type="radio" name={nombre} value={c} checked={elegido === c} onChange={() => onElegir(c)} />
          <span className="puntos__punto" style={{ background: muestraDe(c) }} />
          <span className="solo-lector">{c}</span>
        </label>
      ))}
    </div>
  );
}
