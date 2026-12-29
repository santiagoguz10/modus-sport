import { $, esc, aviso, recordar, recordado } from '../ui/dom.js';
import { iconos } from '../ui/iconos.js';
import { pesos } from '../dominio/texto.js';
import { codigoCupon } from '../dominio/cupon.js';
import { agregar, cambiarCantidad, valida, precioUnidad, totales, textoTotal, mensaje, falta, enlaceWhatsApp } from '../dominio/pedido.js';
import { datos } from '../datos/index.js';
import { estado, producto } from './estado.js';

const CAMPOS = { nombre: 'cNombre', ciudad: 'cCiudad', direccion: 'cDireccion', nota: 'cNota' };
const cliente = () => ({ ...Object.fromEntries(Object.entries(CAMPOS).map(([k, i]) => [k, $(i).value.trim()])), recoge: $('cRecoge').checked });

export function pintarCarrito() {
  const antes = estado.lineas.length;
  estado.lineas = estado.lineas.filter(l => valida(l, producto(l.id)));
  if (estado.lineas.length < antes) aviso('Quitamos prendas que ya no están disponibles.');
  recordar('modus-carrito', estado.lineas);
  $('cuenta').textContent = estado.lineas.reduce((s, l) => s + l.cant, 0);
  $('pedido').hidden = !estado.lineas.length;
  $('lineas').innerHTML = estado.lineas.map((l, i) => {
    const p = producto(l.id), u = precioUnidad(l, p), est = [l.nombre, l.numero && `#${l.numero}`].filter(Boolean).join(' ');
    return `<div class="item">${p.fotos[0] ? `<img src="${esc(p.fotos[0])}" alt="">` : '<span></span>'}<div><strong>${esc(p.nombre)}</strong><div class="small">${esc([l.talla && 'Talla ' + l.talla, l.color].filter(Boolean).join(', '))}</div>${est ? `<div class="small">Estampado: <b>${esc(est)}</b></div>` : ''}
    <div class="r"><div class="qty"><button type="button" data-i="${i}" data-d="-1" aria-label="Quitar una">−</button><span>${l.cant}</span><button type="button" data-i="${i}" data-d="1" aria-label="Agregar una">+</button></div><b>${u == null ? 'Por confirmar' : pesos(u * l.cant)}</b></div></div></div>`;
  }).join('') || `<div class="vacio0">${iconos.bolsa}<p><b>Tu pedido está vacío</b></p><p class="small">Elige una prenda y aparecerá aquí.</p><button class="btn" type="button" data-cerrar>Ver prendas</button></div>`;
  resumen();
}
function resumen() {
  $('entrega').hidden = $('cRecoge').checked;
  const { cupon, lineas, ajustes } = estado, t = totales(lineas, producto, cupon);
  $('cupForm').hidden = !!cupon; $('cupOk').hidden = !cupon;
  if (cupon) $('cupT').textContent = `${cupon.codigo}: ${cupon.porcentaje} % de descuento`;
  $('desglose').innerHTML = cupon && t.subtotal ? `<div><span>Subtotal</span><span>${pesos(t.subtotal)}</span></div><div class="desc"><span>Descuento</span><span>−${pesos(t.descuento)}</span></div>` : '';
  $('total').textContent = textoTotal(t);
  if (lineas.length) $('enviar').href = enlaceWhatsApp(ajustes.whatsapp, mensaje({ tienda: ajustes.nombre, lineas, buscar: producto, cupon, cliente: cliente() }));
}
export function sumar(linea) {
  estado.lineas = agregar(estado.lineas, linea); pintarCarrito(); aviso('Agregada a tu pedido');
  const b = $('abrirCarrito'); b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta');
}
async function aplicarCupon(codigo, silencio) {
  if (!codigo) return;
  $('cupAplicar').disabled = true; $('cupErr').textContent = '';
  try {
    estado.cupon = await datos.validarCupon(codigo);
    recordar('modus-cupon', estado.cupon?.codigo || '');
    if (!estado.cupon && !silencio) $('cupErr').textContent = 'Ese cupón no existe o ya venció.';
    if (estado.cupon) $('cupon').value = '';
  } catch (e) { console.error(e); if (!silencio) $('cupErr').textContent = 'No pudimos revisar el cupón. Intenta de nuevo.'; }
  $('cupAplicar').disabled = false; resumen();
}
export const revisarCupon = () => aplicarCupon(estado.cupon?.codigo || recordado('modus-cupon', ''), true);

export function iniciarCarrito() {
  // Conserva los datos que el cliente escribió con la versión anterior de la tienda.
  const v = recordado('modus-cliente', {}), viejos = { nombre: v.oName, ciudad: v.oCity, direccion: v.oAddr, nota: v.oNote };
  for (const [k, i] of Object.entries(CAMPOS)) $(i).value = v[k] ?? viejos[k] ?? '';
  if (v.recoge ?? v.pick) $('cRecoge').checked = true;
  $('abrirCarrito').addEventListener('click', () => $('carrito').showModal());
  $('lineas').addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    const { i, d } = b.dataset; estado.lineas = cambiarCantidad(estado.lineas, +i, +d); pintarCarrito();
    ($('lineas').querySelector(`[data-i="${i}"][data-d="${d}"]`) || $('carrito').querySelector('[data-cerrar]')).focus();
  });
  $('pedido').addEventListener('input', e => { if (e.target.id !== 'cupon') { recordar('modus-cliente', cliente()); $('cErr').textContent = ''; resumen(); } });
  $('pedido').addEventListener('submit', e => e.preventDefault());
  $('cupAplicar').addEventListener('click', () => aplicarCupon(codigoCupon($('cupon').value)));
  $('cupon').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); aplicarCupon(codigoCupon(e.target.value)); } });
  $('cupQuitar').addEventListener('click', () => { estado.cupon = null; recordar('modus-cupon', ''); resumen(); });
  $('enviar').addEventListener('click', e => { const f = falta(cliente()); if (f) { e.preventDefault(); $('cErr').textContent = `Falta ${f[1]}.`; $(CAMPOS[f[0]]).focus(); } });
}
