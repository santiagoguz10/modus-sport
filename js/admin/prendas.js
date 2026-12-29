import { $, esc, aviso, preguntar } from '../ui/dom.js';
import { datos } from '../datos/index.js';
import { aNumero } from '../dominio/texto.js';
import { normalizar, porEquipo, admiteEstampado } from '../dominio/producto.js';
import { P, vistas, acciones, formularios, cambios, hacer, traer, pantalla, ir, nuevoId, valor, error, intercambiar, flechas } from './base.js';
import { subir, limpiar } from './fotos.js';

let ed;
export const miles = n => n == null ? '' : Number(n).toLocaleString('es-CO');
const mini = u => u ? `<img src="${esc(u)}" alt="">` : '<span class="noimg"></span>';

vistas.prendas = () => pantalla('prendas', `<div class="row"><button class="btn red" type="button" data-a="nuevaPrenda">Agregar prenda</button></div>
  <p class="small">Cambia el precio aquí mismo. Déjalo vacío para mostrar “Consultar precio”.</p>` +
  (porEquipo(P.productos, P.equipos).map(g => `<h2 class="gt">${esc(g.equipo.nombre)}</h2>` + g.prendas.map((p, i) => `<div class="ap">${mini(p.fotos[0])}<div><strong>${esc(p.nombre)}</strong><div class="small">${esc(p.tallas.map(t => t.n + (t.hay ? '' : ' (agotada)')).join(', ') || 'Sin tallas')}${admiteEstampado(p) ? ' · Con estampado' : ''}</div></div>
    <label><span class="small">Precio</span><input data-c="precio" data-id="${esc(p.id)}" data-miles inputmode="numeric" value="${miles(p.precio)}" placeholder="Consultar" aria-label="Precio de ${esc(p.nombre)}"></label>
    <div class="acts"><label class="sw"><input type="checkbox" data-c="visible" data-id="${esc(p.id)}" ${p.visible ? 'checked' : ''}> Visible</label>${flechas('moverPrenda', p.id, i, g.prendas.length)}<button class="lnk" type="button" data-a="editarPrenda" data-id="${esc(p.id)}">Editar</button><button class="lnk" type="button" data-a="borrarPrenda" data-id="${esc(p.id)}">Eliminar</button></div></div>`).join('')).join('') || '<p class="empty">Todavía no hay prendas. Agrega la primera.</p>'));

const estampado = (campo, titulo, v) => `<div class="est"><label class="sw"><input type="checkbox" id="e${campo}Si" data-c="estampado" data-campo="${campo}" ${v != null ? 'checked' : ''}> Permitir ${titulo}</label><label id="e${campo}Caja" ${v != null ? '' : 'hidden'}>Precio por ${titulo}<input id="e${campo}" data-miles inputmode="numeric" value="${miles(v)}" placeholder="0 = gratis"></label></div>`;
function editor() {
  pantalla('prendas', `<h2 class="gt">${ed.esNueva ? 'Nueva prenda' : 'Editar prenda'}</h2><form id="fPrenda" novalidate>
  <div><b>Fotos</b><p class="small">La primera es la principal.</p><div class="phs" id="phs"></div></div>
  <label>Nombre<input id="eNom" value="${esc(ed.nombre)}"></label>
  <div class="two"><label>Equipo<select id="eEq"><option value="">Otras prendas</option>${P.equipos.map(e => `<option value="${esc(e.id)}" ${e.id === ed.equipo_id ? 'selected' : ''}>${esc(e.nombre)}</option>`).join('')}</select></label>
  <label>Tipo de prenda<input id="eCat" list="tipos" value="${esc(ed.categoria)}" placeholder="Camiseta, chaqueta…"></label></div><datalist id="tipos">${[...new Set(P.productos.map(p => p.categoria).filter(Boolean))].map(c => `<option value="${esc(c)}">`).join('')}</datalist>
  <div class="two"><label>Precio<input id="ePre" data-miles inputmode="numeric" value="${miles(ed.precio)}" placeholder="Consultar"></label><label>Precio anterior<input id="eAnt" data-miles inputmode="numeric" value="${miles(ed.precio_antes)}" placeholder="Opcional"></label></div>
  <fieldset class="caja"><legend>Estampado</legend><p class="small">El cliente podrá agregarlo y su precio se suma a la prenda.</p><div class="two">${estampado('Nombre', 'nombre', ed.estampado_nombre)}${estampado('Numero', 'número', ed.estampado_numero)}</div></fieldset>
  <div><b>Tallas</b><p class="small">Toca una talla para marcarla como agotada o disponible.</p><div id="tal"></div><div class="add"><input id="eTal" placeholder="Ej.: S, M, L o 38" aria-label="Nueva talla"><button class="btn line" type="button" data-a="masTalla">Agregar</button></div></div>
  <div><b>Colores (opcional)</b><div id="col"></div><div class="add"><input id="eCol" placeholder="Ej.: rojo, blanco" aria-label="Nuevo color"><button class="btn line" type="button" data-a="masColor">Agregar</button></div></div>
  <label>Descripción<textarea id="eDes" rows="3">${esc(ed.descripcion)}</textarea></label>
  <label class="sw"><input type="checkbox" id="eVis" ${ed.visible ? 'checked' : ''}> Visible en la tienda</label>
  <p class="err" id="eErr" role="alert"></p><div class="save"><button class="btn red">Guardar</button><button class="btn line" type="button" data-a="cancelar" data-v="prendas">Cancelar</button></div></form>`);
  fotos(); listas(); scrollTo({ top: 0, behavior: 'instant' });
}
const fotos = () => { $('phs').innerHTML = ed.fotos.map((f, i) => `<div class="ph">${mini(f)}<div><button class="ic" type="button" data-a="fotoAntes" data-i="${i}" aria-label="Mover antes" ${i ? '' : 'disabled'}>←</button><button class="ic" type="button" data-a="fotoQuitar" data-i="${i}" aria-label="Quitar foto">×</button></div></div>`).join('') + '<label class="up"><span id="upT">Subir fotos</span><input type="file" data-c="fotos" accept="image/*" multiple aria-label="Subir fotos"></label>'; };
const listas = () => {
  $('tal').innerHTML = ed.tallas.map((t, i) => `<span class="chip ${t.hay ? '' : 'no'}"><button type="button" data-a="tallaHay" data-i="${i}">${esc(t.n)} <small>${t.hay ? 'disponible' : 'agotada'}</small></button><button type="button" data-a="tallaQuitar" data-i="${i}" aria-label="Quitar talla ${esc(t.n)}">×</button></span>`).join('');
  $('col').innerHTML = ed.colores.map((c, i) => `<span class="chip"><b>${esc(c)}</b><button type="button" data-a="colorQuitar" data-i="${i}" aria-label="Quitar color ${esc(c)}">×</button></span>`).join('');
};
const partes = id => { const v = $(id).value.split(',').map(s => s.trim()).filter(Boolean); $(id).value = ''; return v; };
const igual = (a, b) => a.toLowerCase() === b.toLowerCase();

Object.assign(acciones, {
  nuevaPrenda() { ed = { ...normalizar({ id: nuevoId(), nombre: '', equipo_id: P.equipos[0]?.id ?? null, tallas: ['S', 'M', 'L', 'XL'].map(n => ({ n, hay: true })), posicion: Math.min(0, ...P.productos.map(p => p.posicion ?? 0)) - 1 }), esNueva: true }; editor(); },
  editarPrenda(b) { ed = structuredClone(P.productos.find(p => p.id === b.dataset.id)); editor(); },
  borrarPrenda(b) { const p = P.productos.find(x => x.id === b.dataset.id); preguntar(`¿Eliminar “${p.nombre}”? No se puede deshacer.`, () => hacer(async () => { await datos.borrarProducto(p.id); await traer(); vistas.prendas(); aviso('Prenda eliminada'); await limpiar(p.fotos); })); },
  moverPrenda: b => hacer(async () => {
    const { id, d } = b.dataset, g = porEquipo(P.productos, P.equipos).find(x => x.prendas.some(p => p.id === id)).prendas, otra = g[g.findIndex(p => p.id === id) + +d], pos = x => P.productos.findIndex(p => p.id === x);
    const n = intercambiar(P.productos, pos(id), pos(otra.id)); await datos.ordenarProductos(n); P.productos = n; vistas.prendas();
  }),
  cancelar: b => hacer(async () => { ir(b.dataset.v); await limpiar(); }),
  masTalla() { partes('eTal').forEach(n => { if (!ed.tallas.some(t => igual(t.n, n))) ed.tallas.push({ n, hay: true }); }); listas(); },
  masColor() { partes('eCol').forEach(n => { if (!ed.colores.some(c => igual(c, n))) ed.colores.push(n); }); listas(); },
  tallaHay(b) { const t = ed.tallas[b.dataset.i]; t.hay = !t.hay; listas(); },
  tallaQuitar(b) { ed.tallas.splice(b.dataset.i, 1); listas(); },
  colorQuitar(b) { ed.colores.splice(b.dataset.i, 1); listas(); },
  fotoAntes(b) { const i = +b.dataset.i; ed.fotos = intercambiar(ed.fotos, i, i - 1); fotos(); },
  fotoQuitar(b) { ed.fotos.splice(b.dataset.i, 1); fotos(); },
});
const rapido = (t, cambio) => hacer(async () => {
  const p = { ...P.productos.find(x => x.id === t.dataset.id), ...cambio };
  try { await datos.guardarProducto(p); P.productos = P.productos.map(x => x.id === p.id ? p : x); aviso('Guardado'); } catch (e) { vistas.prendas(); throw e; }
});
Object.assign(cambios, {
  precio: t => rapido(t, { precio: aNumero(t.value) }),
  visible: t => rapido(t, { visible: t.checked }),
  estampado: t => { const c = $(`e${t.dataset.campo}Caja`); c.hidden = !t.checked; if (t.checked) c.querySelector('input').focus(); },
  fotos: t => hacer(async () => { const de = ed; $('upT').textContent = 'Subiendo…'; try { for (const f of [...t.files]) de.fotos.push(await subir(f)); } finally { if ($('phs') && ed === de) fotos(); } }),
});
formularios.fPrenda = () => {
  acciones.masTalla(); acciones.masColor();
  if (!valor('eNom')) return error('eErr', 'Escribe el nombre de la prenda.', 'eNom');
  const est = c => $(`e${c}Si`).checked ? aNumero(valor(`e${c}`)) ?? 0 : null, { esNueva, ...p } = ed;
  Object.assign(p, { nombre: valor('eNom'), equipo_id: valor('eEq') || null, categoria: valor('eCat'), precio: aNumero(valor('ePre')), precio_antes: aNumero(valor('eAnt')), estampado_nombre: est('Nombre'), estampado_numero: est('Numero'), descripcion: valor('eDes'), visible: $('eVis').checked });
  hacer(async () => { const antes = P.productos.find(x => x.id === p.id)?.fotos; await datos.guardarProducto(p); await traer(); ir('prendas'); aviso('Prenda guardada'); await limpiar(antes); });
};
