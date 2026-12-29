import { $, esc, color, transicion } from '../ui/dom.js';
import { pesos, paraBuscar } from '../dominio/texto.js';
import { porEquipo, disponible, enOferta, admiteEstampado } from '../dominio/producto.js';
import { estado, visibles } from './estado.js';
import { abrirDetalle } from './detalle.js';

const tarjeta = p => `<button type="button" class="card ${disponible(p) ? '' : 'out'}" data-p="${esc(p.id)}">
  <span class="pic">${p.fotos[0] ? `<img src="${esc(p.fotos[0])}" alt="" loading="lazy">` : ''}${disponible(p) ? enOferta(p) ? '<span class="tag">Oferta</span>' : '' : '<span class="tag">Agotada</span>'}</span>
  <span class="n">${esc(p.nombre)}</span>
  <span class="price">${p.precio == null ? 'Consultar precio' : pesos(p.precio)}${enOferta(p) ? `<s>${pesos(p.precio_antes)}</s>` : ''}</span>
  ${admiteEstampado(p) ? '<span class="perso">Ponle tu nombre o número</span>' : ''}</button>`;

export function pintarCatalogo() {
  const todos = porEquipo(visibles(), estado.equipos);
  if (!todos.some(g => g.equipo.nombre === estado.equipo)) estado.equipo = '';
  $('equipos').innerHTML = [{ equipo: { nombre: '' } }, ...todos].map(({ equipo: e }) => `<button type="button" data-equipo="${esc(e.nombre)}" aria-pressed="${e.nombre === estado.equipo}">${e.nombre ? `<i style="background:${color(e.color)}"></i>` : ''}${esc(e.nombre || 'Todos')}</button>`).join('');
  const q = paraBuscar(estado.busqueda);
  const grupos = todos.filter(g => !estado.equipo || g.equipo.nombre === estado.equipo)
    .map(g => ({ ...g, prendas: g.prendas.filter(p => paraBuscar([p.nombre, p.categoria, p.descripcion, g.equipo.nombre].join(' ')).includes(q)) })).filter(g => g.prendas.length);
  $('grupos').innerHTML = grupos.map(({ equipo: e, prendas }) => `<section class="grupo" style="--equipo:${color(e.color)}"><h2>${esc(e.nombre)}</h2><div class="grid">${prendas.map(tarjeta).join('')}</div></section>`).join('')
    || `<p class="empty">${visibles().length ? 'No encontramos prendas con esa búsqueda. Prueba con otra palabra.' : 'Pronto habrá prendas aquí.'}</p>`;
}
export function iniciarCatalogo() {
  $('q').addEventListener('input', e => { estado.busqueda = e.target.value; pintarCatalogo(); });
  $('equipos').addEventListener('click', e => { const b = e.target.closest('[data-equipo]'); if (b) transicion(() => { estado.equipo = b.dataset.equipo; pintarCatalogo(); [...$('equipos').children].find(x => x.dataset.equipo === estado.equipo)?.focus({ preventScroll: true }); }); });
  $('grupos').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) abrirDetalle(b.dataset.p, b.querySelector('img')); });
  $('verPrendas').addEventListener('click', () => $('catalogo').scrollIntoView());
}
