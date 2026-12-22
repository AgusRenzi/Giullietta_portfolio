const NUMERO = (import.meta.env.VITE_WHATSAPP ?? '').replace(/\D/g, '');
const INSTAGRAM = (import.meta.env.VITE_INSTAGRAM ?? '').replace(/^@/, '');

export const instagramUrl = INSTAGRAM ? `https://www.instagram.com/${INSTAGRAM}/` : null;

export function whatsappUrl(mensaje = '¡Hola Giulietta! Quiero hacer una consulta.') {
  return `https://wa.me/${NUMERO}?text=${encodeURIComponent(mensaje)}`;
}

export function mensajeCartera(nombre: string, color?: string) {
  return `¡Hola Giulietta! Quiero consultar por: ${nombre}${color ? ` (color ${color})` : ''}`;
}

const pesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });

export const formatearPrecio = (valor: number) => pesos.format(valor);
