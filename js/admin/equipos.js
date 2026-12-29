import { $, esc, color, aviso, preguntar } from '../ui/dom.js';
import { datos } from '../datos/index.js';
import { P, vistas, acciones, formularios, hacer, traer, pantalla, ir, nuevoId, valor, error, intercambiar, flechas } from './base.js';

let ed = null;
const vacio = () => ({ id: nuevoId(), nombre: '', color: '#c9161c', posicion: P.equipos.length });
vistas.equipos = (e = null) => {
  ed = e;
  const x = e || vacio();
  pantalla('equipos', `<form id="fEquipo" class="caja" novalidate><h2>${e ? 'Editar equipo' : 'Nuevo equipo'}</h2><p class="small">Cada equipo es una sección de la tienda. Aparece cuando tiene al menos una prenda visible.</p>
  <div class="linea"><label>Nombre<input id="qNom" maxlength="60" value="${esc(x.nombre)}" placeholder="Ej.: Selección Colombia"></label><label>Color<input id="qCol" type="color" value="${color(x.color)}"></label></div>
  <p class="err" id="qErr" role="alert"></p><div class="row"><button class="btn red">${e ? 'Guardar' : 'Crear equipo'}</button>${e ? '<button class="btn line" type="button" data-a="ir" data-v="equipos">Cancelar</button>' : ''}</div></form>` +
  (P.equipos.map((q, i) => { const n = P.productos.filter(p => p.equipo_id === q.id).length; return `<div class="fila"><i style="background:${color(q.color)}"></i><div><strong>${esc(q.nombre)}</strong><div class="small">${n} ${n === 1 ? 'prenda' : 'prendas'}</div></div><div class="acts">${flechas('moverEquipo', q.id, i, P.equipos.length)}<button class="lnk" type="button" data-a="editarEquipo" data-id="${esc(q.id)}">Editar</button><button class="lnk" type="button" data-a="borrarEquipo" data-id="${esc(q.id)}">Eliminar</button></div></div>`; }).join('') || '<p class="empty">Crea el primer equipo.</p>'));
};
const de = b => P.equipos.find(q => q.id === b.dataset.id);
Object.assign(acciones, {
  editarEquipo(b) { vistas.equipos(de(b)); $('qNom').focus(); },
  borrarEquipo(b) {
    const q = de(b);
    if (P.productos.some(p => p.equipo_id === q.id)) return aviso('Este equipo tiene prendas. Muévelas a otro equipo o elimínalas primero.');
    preguntar(`¿Eliminar el equipo “${q.nombre}”?`, () => hacer(async () => { await datos.borrarEquipo(q.id); await traer(); ir('equipos'); aviso('Equipo eliminado'); }));
  },
  moverEquipo: b => hacer(async () => { const i = P.equipos.indexOf(de(b)), n = intercambiar(P.equipos, i, i + +b.dataset.d); await datos.ordenarEquipos(n); P.equipos = n; vistas.equipos(); }),
});
formularios.fEquipo = () => {
  const nombre = valor('qNom'), x = { ...(ed || vacio()), nombre, color: valor('qCol') };
  if (!nombre) return error('qErr', 'Escribe el nombre del equipo.', 'qNom');
  if (P.equipos.some(q => q.id !== x.id && q.nombre.toLowerCase() === nombre.toLowerCase())) return error('qErr', 'Ya existe un equipo con ese nombre.', 'qNom');
  hacer(async () => { await datos.guardarEquipo(x); await traer(); ir('equipos'); aviso('Equipo guardado'); });
};
