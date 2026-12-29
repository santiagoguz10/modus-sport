import { pesos } from './texto.js';

export const nuevaLinea = x => ({ id: x.id, cant: x.cant ?? 1, talla: x.talla || '', color: x.color || '', nombre: x.nombre || '', numero: x.numero || '' });
const misma = (a, b) => ['id', 'talla', 'color', 'nombre', 'numero'].every(k => a[k] === b[k]);
const tope = n => Math.min(99, Math.max(1, n));

export function agregar(lineas, linea) {
  const i = lineas.findIndex(l => misma(l, linea));
  return i < 0 ? [...lineas, linea] : lineas.map((l, n) => n === i ? { ...l, cant: tope(l.cant + linea.cant) } : l);
}
export const cambiarCantidad = (lineas, i, d) => lineas.map((l, n) => n === i ? { ...l, cant: Math.min(99, l.cant + d) } : l).filter(l => l.cant > 0);

// La línea sigue siendo posible con el catálogo actual (talla con existencias, estampado ofrecido, etc.).
export const valida = (l, p) => !!p && p.visible
  && (p.tallas.length ? p.tallas.some(t => t.n === l.talla && t.hay) : !l.talla)
  && (p.colores.length ? p.colores.includes(l.color) : !l.color)
  && (!l.nombre || p.estampado_nombre != null) && (!l.numero || p.estampado_numero != null);

export const costoEstampado = (l, p) => (l.nombre ? p.estampado_nombre || 0 : 0) + (l.numero ? p.estampado_numero || 0 : 0);
export const precioUnidad = (l, p) => p.precio == null ? null : p.precio + costoEstampado(l, p);

export function totales(lineas, buscar, cupon) {
  const precios = lineas.map(l => { const u = precioUnidad(l, buscar(l.id)); return u == null ? null : u * l.cant; });
  const subtotal = precios.reduce((s, x) => s + (x || 0), 0);
  const descuento = cupon ? Math.round(subtotal * cupon.porcentaje / 100) : 0;
  return { subtotal, descuento, total: subtotal - descuento, porConfirmar: precios.includes(null) };
}
export const textoTotal = t => t.porConfirmar ? (t.subtotal ? `${pesos(t.total)} + prendas por confirmar` : 'Por confirmar') : pesos(t.total);

export const falta = c => !c.nombre ? ['nombre', 'tu nombre'] : c.recoge ? null : !c.ciudad ? ['ciudad', 'la ciudad'] : !c.direccion ? ['direccion', 'la dirección'] : null;

export function mensaje({ tienda, lineas, buscar, cupon, cliente }) {
  const t = totales(lineas, buscar, cupon), extra = n => n ? ` (+${pesos(n)})` : '';
  const detalle = lineas.flatMap(l => {
    const p = buscar(l.id), u = precioUnidad(l, p);
    const est = [l.nombre && `nombre ${l.nombre}${extra(p.estampado_nombre)}`, l.numero && `número ${l.numero}${extra(p.estampado_numero)}`].filter(Boolean);
    return [`• ${l.cant} × ${[p.nombre, l.talla && `talla ${l.talla}`, l.color].filter(Boolean).join(', ')}: ${u == null ? 'precio por confirmar' : pesos(u * l.cant)}`, est.length && `   Estampado: ${est.join(', ')}`];
  });
  return [
    `Hola ${tienda} 👋 Quiero hacer este pedido:`, '', ...detalle, '',
    cupon && t.subtotal > 0 && `Subtotal: ${pesos(t.subtotal)}`,
    cupon && `Cupón ${cupon.codigo} (${cupon.porcentaje} %)${t.descuento ? `: -${pesos(t.descuento)}` : ''}`,
    `*Total: ${textoTotal(t)}*`, '',
    `Nombre: ${cliente.nombre}`,
    cliente.recoge ? 'Entrega: recojo en tienda' : `Entrega: ${cliente.direccion}, ${cliente.ciudad}`,
    cliente.nota && `Nota: ${cliente.nota}`,
  ].filter(x => x === '' || x).filter((x, i, a) => !(x === '' && i === a.length - 1)).join('\n');
}
export const enlaceWhatsApp = (numero, texto) => `https://wa.me/${numero}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
