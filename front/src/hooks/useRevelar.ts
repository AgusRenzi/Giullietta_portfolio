// Entrada al hacer scroll. El contenido es visible por defecto: solo se oculta con html.js
// y se muestra en cuanto entra en pantalla.

let observador: IntersectionObserver | null = null;

function obtenerObservador() {
  if (!observador) {
    observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add('es-visible');
            observador!.unobserve(entrada.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
  }
  return observador;
}

export function revelar(nodo: Element | null) {
  if (!nodo || !('IntersectionObserver' in window) || nodo.classList.contains('revela')) return;
  nodo.classList.add('revela');
  obtenerObservador().observe(nodo);
}
