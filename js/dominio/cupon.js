import { sinTildes } from './texto.js';
export const codigoCupon = s => sinTildes(s).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
// Fecha de hoy en Colombia, AAAA-MM-DD. El cupón vale hasta el final del día de vencimiento.
export const hoy = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
export const estadoCupon = (c, dia = hoy()) => c.vence < dia ? 'Vencido' : c.activo ? 'Activo' : 'Pausado';
export const fechaLarga = f => new Date(f + 'T12:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
export function errorCupon(c) {
  if (c.codigo.length < 3) return 'El nombre debe tener al menos 3 letras o números.';
  if (!Number.isInteger(c.porcentaje) || c.porcentaje < 1 || c.porcentaje > 100) return 'El descuento debe estar entre 1 y 100 %.';
  if (!/^\d{4}-\d\d-\d\d$/.test(c.vence)) return 'Elige hasta qué fecha es válido.';
  return '';
}
