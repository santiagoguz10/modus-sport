import { $, esc, color, contraste, transicion } from '../ui/dom.js';
import { iconos } from '../ui/iconos.js';
import { pesos } from '../dominio/texto.js';
import { disponible, admiteEstampado, enOferta, limpiarNombre, limpiarNumero, MAX_NOMBRE } from '../dominio/producto.js';
import { nuevaLinea, precioUnidad } from '../dominio/pedido.js';
import { estado, producto } from './estado.js';
import { sumar } from './carrito.js';

let p, sel;
const mas = n => n ? ` <small>+${pesos(n)}</small>` : ' <small>gratis</small>';
const opciones = (titulo, clave, l) => l.length ? `<fieldset class="ops"><legend>${titulo}</legend>${l.map(o => `<label><input type="radio" name="d-${clave}" data-op="${clave}" value="${esc(o.n)}" ${o.hay ? '' : 'disabled'} ${sel[clave] === o.n ? 'checked' : ''}><span>${esc(o.n)}</span></label>`).join('')}</fieldset>` : '';

// Espalda de camiseta que muestra el estampado mientras se escribe.
const espalda = c => `<svg class="espalda" viewBox="0 0 220 210" role="img" aria-label="Vista previa del estampado" style="color:${c};--tinta:${contraste(c)}"><path fill="currentColor" d="M78 12c10 9 54 9 64 0l34 13 38 46-31 24-15-14v117q-58 12-116 0V81L37 95 6 71l38-46z"/><path fill="#000" opacity=".14" d="M168 81v117q-14 3-28 5c12-40 16-80 10-120zM52 81 37 95l-8-6 21-24z"/><path fill="none" stroke="#fff" stroke-width="4" d="M78 12c10 11 54 11 64 0"/><text id="vNom" x="110" y="66" text-anchor="middle"></text><text id="vNum" x="110" y="150" text-anchor="middle"></text></svg>`;

function pintar() {
  const e = estado.equipos.find(x => x.id === p.equipo_id), ok = disponible(p);
  $('detalle').innerHTML = `<button class="x" type="button" data-cerrar aria-label="Cerrar">${iconos.cerrar}</button>
  <div class="gal" tabindex="0">${p.fotos.map(f => `<img src="${esc(f)}" alt="${esc(p.nombre)}">`).join('')}</div>
  <div class="info">
    <div>${e ? `<p class="eq">${esc(e.nombre)}</p>` : ''}<h2>${esc(p.nombre)}</h2><p class="price">${p.precio == null ? 'Consultar precio' : pesos(p.precio)}${enOferta(p) ? `<s>${pesos(p.precio_antes)}</s>` : ''}</p></div>
    ${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ''}
    ${opciones('Talla', 'talla', p.tallas)}${opciones('Color', 'color', p.colores.map(n => ({ n, hay: true })))}
    ${ok && admiteEstampado(p) ? `<div class="estampa"><div class="campos"><strong>Personalízala</strong><span class="small">Es opcional. Deja vacío lo que no quieras.</span>
      ${p.estampado_nombre != null ? `<label>Nombre${mas(p.estampado_nombre)}<input id="dNom" maxlength="${MAX_NOMBRE}" autocomplete="off" autocapitalize="characters" placeholder="Tu nombre"></label>` : ''}
      ${p.estampado_numero != null ? `<label>Número${mas(p.estampado_numero)}<input id="dNum" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="Del 00 al 99"></label>` : ''}</div>${espalda(color(e?.color))}</div>` : ''}
    <p class="err" id="dErr" role="alert"></p>
    <div class="compra"><div class="qty"><button type="button" data-mas="-1" aria-label="Quitar una">−</button><span id="dCant" aria-live="polite">1</span><button type="button" data-mas="1" aria-label="Agregar una">+</button></div>
    <button type="button" class="btn red" id="dAgregar" ${ok ? '' : 'disabled'}></button></div>
  </div>`;
  refrescar();
}
function refrescar() {
  const u = precioUnidad(sel, p);
  $('dCant').textContent = sel.cant;
  $('dAgregar').textContent = !disponible(p) ? 'Agotada' : u == null ? 'Agregar al pedido' : `Agregar · ${pesos(u * sel.cant)}`;
  if (!$('vNom')) return;
  const n = sel.nombre || (!sel.numero && p.estampado_nombre != null ? 'NOMBRE' : '');
  $('vNom').textContent = n; $('vNom').style.fontSize = Math.min(22, 150 / Math.max(n.length, 1)) + 'px'; $('vNom').classList.toggle('vacio', !sel.nombre);
  $('vNum').textContent = sel.numero || (!sel.nombre && p.estampado_numero != null ? '10' : ''); $('vNum').classList.toggle('vacio', !sel.numero);
}
export function abrirDetalle(id, img) {
  p = producto(id);
  const hay = p.tallas.filter(t => t.hay);
  sel = nuevaLinea({ id, talla: hay.length === 1 ? hay[0].n : '', color: p.colores.length === 1 ? p.colores[0] : '' });
  if (img) img.style.viewTransitionName = 'prenda';
  transicion(() => {
    if (img) img.style.viewTransitionName = '';
    pintar(); $('detalle').showModal(); $('detalle').scrollTop = 0;
    const g = $('detalle').querySelector('.gal img'); if (g && img) { g.style.viewTransitionName = 'prenda'; setTimeout(() => { g.style.viewTransitionName = ''; }, 600); }
  });
}
export function iniciarDetalle() {
  const d = $('detalle');
  d.addEventListener('change', e => { if (e.target.dataset.op) { sel[e.target.dataset.op] = e.target.value; $('dErr').textContent = ''; } });
  d.addEventListener('input', e => {
    if (e.target.id === 'dNom') { const v = limpiarNombre(e.target.value); if (v !== e.target.value) e.target.value = v; sel.nombre = v.trim(); refrescar(); }
    if (e.target.id === 'dNum') { sel.numero = e.target.value = limpiarNumero(e.target.value); refrescar(); }
  });
  d.addEventListener('click', e => {
    const q = e.target.closest('[data-mas]');
    if (q) { sel.cant = Math.min(99, Math.max(1, sel.cant + +q.dataset.mas)); refrescar(); }
    if (e.target.id !== 'dAgregar') return;
    const f = p.tallas.length && !sel.talla ? 'Elige una talla para continuar.' : p.colores.length && !sel.color ? 'Elige un color para continuar.' : '';
    $('dErr').textContent = f;
    if (f) return d.querySelector('[data-op]:not(:disabled)').focus();
    sumar({ ...sel }); d.close();
  });
}
