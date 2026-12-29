export const $ = id => document.getElementById(id);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const color = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#c9161c';
// Letra blanca o negra según qué tan claro sea el fondo.
export const contraste = c => { const [r, g, b] = color(c).match(/\w\w/g).map(x => parseInt(x, 16)); return r * .299 + g * .587 + b * .114 > 150 ? '#141414' : '#ffffff'; };
export const recordar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento: seguimos */ } };
export const recordado = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

let reloj;
export function aviso(t) { const e = $('aviso'); e.textContent = t; e.classList.add('on'); clearTimeout(reloj); reloj = setTimeout(() => e.classList.remove('on'), 2800); }
export function preguntar(t, f) { $('preguntaT').textContent = t; $('preguntaOk').onclick = () => { $('pregunta').close(); f(); }; $('pregunta').showModal(); }

const quieto = matchMedia('(prefers-reduced-motion: reduce)');
// Cambia la pantalla con una transición suave donde el navegador la soporta.
export async function transicion(f) {
  if (!document.startViewTransition || quieto.matches) return f();
  const t = document.startViewTransition(f); t.ready.catch(() => {}); t.finished.catch(() => {}); await t.updateCallbackDone;
}
const fuera = e => { const r = e.target.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
document.addEventListener('click', e => { if (e.target.closest('[data-cerrar]') || (e.target.matches('dialog.hoja') && e.detail && fuera(e))) e.target.closest('dialog').close(); });
