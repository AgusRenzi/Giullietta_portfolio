import { enlace } from '../../lib/ruta';
import { Button } from '../ui/Button';
import { Logo } from '../ui/Logo';

// Hero: foto de producto a pantalla completa, GIULIETTA gigante semitransparente y un arco crema
// con el logo (título principal de la página), la frase y un único botón.
export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-titulo">
      <img
        className="hero__fondo"
        src="/img/hero.webp"
        alt="Riñonera bordó con placa Giulietta, apoyada sobre un tronco de madera junto a unas pampas"
        width="1672"
        height="941"
        fetchPriority="high"
        decoding="async"
      />
      <div className="hero__marca" aria-hidden="true">
        <Logo tono="crema" decorativo />
      </div>

      <div className="hero__arco">
        <div className="hero__contenido">
          <div className="hero__marca-titulo hero__entra hero__entra--1">
            <h1 id="hero-titulo">
              <Logo />
            </h1>
            <p className="hero__frase">Carteras de diseño propio</p>
          </div>
          <Button href={enlace.coleccion()} className="hero__boton hero__entra hero__entra--2">
            Ver colección
          </Button>
        </div>
      </div>
    </section>
  );
}
