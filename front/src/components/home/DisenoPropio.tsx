import { enlace } from '../../lib/ruta';
import { revelar } from '../../hooks/useRevelar';
import { Floral } from '../ui/Floral';
import { Foto } from '../ui/Foto';
import { Icono } from '../ui/Icono';

// Pantalla partida: foto a la izquierda y texto sobre verde oliva a la derecha.
export function DisenoPropio() {
  return (
    <section id="diseno" className="partida" aria-labelledby="diseno-titulo">
      <Foto
        src="/img/diseno-propio.webp"
        alt="Mochila Viaggio negra con placa Giulietta, apoyada en un banco verde"
        acento="caramelo"
        icono="mochila"
        forma="recto"
        className="partida__foto"
      />
      <div className="partida__texto">
        <h2 id="diseno-titulo" ref={revelar}>
          Diseños hechos para vos
        </h2>
        <p ref={revelar} style={{ '--i': 1 } as React.CSSProperties}>
          Cada modelo nace en nuestro tablero: lo dibujamos pensando en cómo lo vas a usar todos los días.
        </p>
        <a className="enlace-subrayado" href={enlace.coleccion()} ref={revelar} style={{ '--i': 2 } as React.CSSProperties}>
          Ver los modelos <Icono nombre="flecha-der" />
        </a>
        <Floral tipo="rama" className="partida__floral" />
      </div>
    </section>
  );
}
