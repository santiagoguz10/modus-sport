// Lo común del panel: datos en memoria, navegación, y operaciones protegidas contra doble envío.
import { $, esc, aviso } from '../ui/dom.js';
import { datos } from '../datos/index.js';

export const P = { raiz: null, productos: [], equipos: [], cupones: [], ajustes: {}, vista: '' };
export const vistas = {}, acciones = {}, formularios = {}, cambios = {};

export async function traer() { const [productos, equipos, cupones, ajustes] = await Promise.all([datos.productos(), datos.equipos(), datos.cupones(), datos.ajustes()]); Object.assign(P, { productos, equipos, cupones, ajustes }); }

let ocupado = false;
export async function hacer(f) {
  if (ocupado) return aviso('Un momento, todavía estamos guardando.');
  ocupado = true; P.raiz.setAttribute('aria-busy', 'true');
  try { await f(); } catch (e) { console.error(e); aviso(e?.code === '23505' ? 'Ya existe uno con ese nombre.' : e?.code ? 'No se pudo guardar. Intenta de nuevo.' : e?.message || 'No se pudo guardar. Revisa tu conexión.'); }
  finally { ocupado = false; P.raiz.removeAttribute('aria-busy'); }
}
const PESTANAS = [['prendas', 'Prendas'], ['equipos', 'Equipos'], ['cupones', 'Cupones'], ['ajustes', 'Mi tienda']];
export function pantalla(vista, html) {
  P.vista = vista;
  P.raiz.innerHTML = `<div class="abar"><h1>Panel</h1><span><a href="#">Ver tienda</a>${datos.real ? '<button class="lnk" type="button" data-a="salir">Salir</button>' : ''}</span></div>
  <nav class="tabs" aria-label="Secciones">${PESTANAS.map(([v, t]) => `<button type="button" data-a="ir" data-v="${v}" ${v === vista ? 'aria-current="page"' : ''}>${t}</button>`).join('')}</nav>
  ${datos.real ? '' : '<p class="note">Versión de muestra: los cambios se guardan solo en este navegador. Los precios de estampado y el cupón MODUS10 son ejemplos.</p>'}${html}`;
}
export const ir = v => { vistas[v](); scrollTo({ top: 0, behavior: 'instant' }); };
acciones.ir = b => ir(b.dataset.v);
export const nuevoId = () => crypto.randomUUID?.() || 'x' + Date.now();
export const valor = id => $(id).value.trim();
export const error = (id, texto, campo) => { $(id).textContent = texto; if (campo) $(campo).focus(); };
export const intercambiar = (l, i, j) => { const n = [...l]; [n[i], n[j]] = [n[j], n[i]]; return n; };
export const flechas = (accion, id, i, n) => `<button class="ic" type="button" data-a="${accion}" data-id="${esc(id)}" data-d="-1" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><button class="ic" type="button" data-a="${accion}" data-id="${esc(id)}" data-d="1" aria-label="Bajar" ${i < n - 1 ? '' : 'disabled'}>↓</button>`;
