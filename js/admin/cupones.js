import { $, esc, aviso, preguntar } from '../ui/dom.js';
import { datos } from '../datos/index.js';
import { aNumero } from '../dominio/texto.js';
import { codigoCupon, estadoCupon, errorCupon, fechaLarga, hoy } from '../dominio/cupon.js';
import { P, vistas, acciones, formularios, cambios, hacer, traer, pantalla, ir, nuevoId, valor, error } from './base.js';

let ed = null;
vistas.cupones = (e = null) => {
  ed = e;
  pantalla('cupones', `<form id="fCupon" class="caja" novalidate><h2>${e ? 'Editar cupón' : 'Nueva campaña'}</h2><p class="small">El nombre es lo que el cliente escribe en su pedido. El descuento se aplica a todo el pedido, incluido el estampado.</p>
  <label>Nombre del cupón<input id="kCod" data-codigo maxlength="20" autocapitalize="characters" autocomplete="off" value="${esc(e?.codigo)}" placeholder="NAVIDAD20"></label>
  <div class="two"><label>Descuento (%)<input id="kPor" inputmode="numeric" maxlength="3" value="${esc(e?.porcentaje)}" placeholder="20"></label><label>Válido hasta<input id="kVen" type="date" min="${hoy()}" value="${esc(e?.vence)}"></label></div>
  <p class="err" id="kErr" role="alert"></p><div class="row"><button class="btn red">${e ? 'Guardar' : 'Crear cupón'}</button>${e ? '<button class="btn line" type="button" data-a="ir" data-v="cupones">Cancelar</button>' : ''}</div></form>` +
  (P.cupones.map(c => { const s = estadoCupon(c); return `<div class="fila cup"><div class="pct">${esc(c.porcentaje)} %</div><div><strong>${esc(c.codigo)}</strong><div class="small">Hasta el ${esc(fechaLarga(c.vence))}</div><span class="est-${s}">${s}</span></div><div class="acts">${s === 'Vencido' ? '' : `<label class="sw"><input type="checkbox" data-c="cuponActivo" data-id="${esc(c.id)}" ${c.activo ? 'checked' : ''}> Activo</label>`}<button class="lnk" type="button" data-a="editarCupon" data-id="${esc(c.id)}">Editar</button><button class="lnk" type="button" data-a="borrarCupon" data-id="${esc(c.id)}">Eliminar</button></div></div>`; }).join('') || '<p class="empty">Todavía no hay cupones.</p>'));
};
const de = b => P.cupones.find(c => c.id === b.dataset.id);
acciones.editarCupon = b => { vistas.cupones(de(b)); $('kCod').focus(); };
acciones.borrarCupon = b => { const c = de(b); preguntar(`¿Eliminar el cupón “${c.codigo}”?`, () => hacer(async () => { await datos.borrarCupon(c.id); await traer(); ir('cupones'); aviso('Cupón eliminado'); })); };
cambios.cuponActivo = t => hacer(async () => { try { await datos.guardarCupon({ ...de(t), activo: t.checked }); await traer(); aviso(t.checked ? 'Cupón activado' : 'Cupón pausado'); } finally { vistas.cupones(); } });
formularios.fCupon = () => {
  const c = { id: nuevoId(), activo: true, ...ed, codigo: codigoCupon(valor('kCod')), porcentaje: aNumero(valor('kPor')), vence: valor('kVen') };
  const m = errorCupon(c) || (c.vence < hoy() ? 'La fecha ya pasó. Elige una desde hoy.' : '') || (P.cupones.some(x => x.id !== c.id && x.codigo === c.codigo) ? 'Ya existe un cupón con ese nombre.' : '');
  if (m) return error('kErr', m);
  hacer(async () => { await datos.guardarCupon(c); await traer(); ir('cupones'); aviso('Cupón guardado'); });
};
