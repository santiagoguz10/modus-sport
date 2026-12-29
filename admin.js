{
const { $, esc, aviso } = window.UI;
const A = $('admin');
let l = [], aj = {}, ed = null, nuevas = [], vista = 'lista', ocupado = false;
const error = e => { console.error(e); aviso(e?.message?.length < 120 ? e.message : 'No se pudo guardar. Revisa tu conexión.'); };
const num = v => { const d = String(v).replace(/\D/g, ''); return d ? +d : null; };
const miles = n => n == null ? '' : Number(n).toLocaleString('es-CO');
const img = u => u ? `<img src="${esc(u)}" alt="">` : '<span class="noimg"></span>';
// Evita dobles envíos mientras una operación está en curso.
const hacer = async f => { if (ocupado) return; ocupado = true; A.setAttribute('aria-busy', 'true'); try { await f(); } catch (e) { error(e); } finally { ocupado = false; A.removeAttribute('aria-busy'); } };
const preguntar = (t, f) => { $('askT').textContent = t; $('askOk').onclick = () => { $('ask').close(); f(); }; $('ask').showModal(); };

async function abrir() {
  A.innerHTML = '<p>Cargando…</p>';
  try { if (!(await Datos.esAdmin())) return login(); await traer(); lista(); }
  catch (e) { console.error(e); A.innerHTML = '<p>No se pudo abrir el panel.</p><p><button class="btn" type="button" data-a="abrir">Intentar de nuevo</button></p>'; }
}
const traer = async () => { [l, aj] = await Promise.all([Datos.productos(), Datos.ajustes()]); };
function login() {
  vista = 'login';
  A.innerHTML = `<form class="login" id="fLogin"><h2>Entrar al panel</h2><label>Correo<input id="aMail" type="email" autocomplete="username" required></label><label>Contraseña<input id="aPass" type="password" autocomplete="current-password" required></label><p class="err" id="aErr" role="alert"></p><button class="btn red">Entrar</button><a href="#" class="small">Volver a la tienda</a></form>`;
}
const barra = t => `<div class="abar"><h2>${t}</h2><a href="#">Ver tienda</a></div>${Datos.real ? '' : '<p class="note">Versión de muestra: los cambios se guardan solo en este navegador y nadie más los ve.</p>'}`;
function lista() {
  vista = 'lista';
  A.innerHTML = barra('Panel') + `<div class="row"><button class="btn red" type="button" data-a="nueva">Agregar prenda</button><button class="btn line" type="button" data-a="ajustes">Datos de la tienda</button>${Datos.real ? '<button class="lnk" type="button" data-a="salir">Cerrar sesión</button>' : ''}</div>
  <p class="small" style="margin:20px 0 4px">Cambia el precio aquí mismo. Déjalo vacío para mostrar “Consultar precio”.</p>` +
  (l.map((p, i) => `<div class="ap" data-id="${esc(p.id)}">${img(p.fotos[0])}<div><strong>${esc(p.nombre)}</strong><div class="small">${esc(p.tallas.map(t => t.n + (t.hay ? '' : ' (agotada)')).join(', ') || 'Sin tallas')}</div></div>
    <label><span class="small">Precio</span><input class="pr" inputmode="numeric" value="${miles(p.precio)}" placeholder="Consultar" aria-label="Precio de ${esc(p.nombre)}"></label>
    <div class="acts"><label class="sw"><input type="checkbox" class="vis" ${p.visible ? 'checked' : ''}> Visible</label><button class="ic" type="button" data-a="sube" aria-label="Subir" ${i ? '' : 'disabled'}>↑</button><button class="ic" type="button" data-a="baja" aria-label="Bajar" ${i < l.length - 1 ? '' : 'disabled'}>↓</button><button class="lnk" type="button" data-a="editar">Editar</button><button class="lnk" type="button" data-a="borrar">Eliminar</button></div></div>`).join('') || '<p class="empty">Todavía no hay prendas. Agrega la primera.</p>');
}
function editor() {
  vista = 'editor';
  A.innerHTML = barra(ed.esNueva ? 'Nueva prenda' : 'Editar prenda') + `<form class="ed" id="fProd" novalidate>
  <div><span class="lab">Fotos</span><p class="small">La primera es la principal.</p><div class="phs" id="phs"></div></div>
  <label>Nombre<input id="eNom" value="${esc(ed.nombre)}"></label>
  <div class="two"><label>Precio<input id="ePre" inputmode="numeric" value="${miles(ed.precio)}" placeholder="Consultar"></label><label>Precio anterior<input id="eAnt" inputmode="numeric" value="${miles(ed.precio_antes)}" placeholder="Opcional"></label></div>
  <label>Categoría<input id="eCat" list="cs" value="${esc(ed.categoria)}" placeholder="Camisetas"></label><datalist id="cs">${[...new Set(l.map(p => p.categoria))].map(c => `<option value="${esc(c)}">`).join('')}</datalist>
  <div><span class="lab">Tallas</span><p class="small">Toca una talla para marcarla como agotada o disponible.</p><div id="tal"></div><div class="add"><input id="eTal" placeholder="Ej.: S, M, L o 38" aria-label="Nueva talla"><button class="btn line" type="button" data-a="masTalla">Agregar</button></div></div>
  <div><span class="lab">Colores (opcional)</span><div id="col"></div><div class="add"><input id="eCol" placeholder="Ej.: rojo, blanco" aria-label="Nuevo color"><button class="btn line" type="button" data-a="masColor">Agregar</button></div></div>
  <label>Descripción<textarea id="eDes" rows="3">${esc(ed.descripcion)}</textarea></label>
  <label class="sw"><input type="checkbox" id="eVis" ${ed.visible ? 'checked' : ''}> Visible en la tienda</label>
  <p class="err" id="eErr" role="alert"></p>
  <div class="save"><button class="btn red">Guardar</button><button class="btn line" type="button" data-a="cancelar">Cancelar</button></div></form>`;
  fotos(); chips(); scrollTo(0, 0);
}
const fotos = () => { $('phs').innerHTML = ed.fotos.map((f, i) => `<div class="ph">${img(f)}<div><button class="ic" type="button" data-a="fIzq" data-i="${i}" aria-label="Mover antes" ${i ? '' : 'disabled'}>←</button><button class="ic" type="button" data-a="fQuita" data-i="${i}" aria-label="Quitar foto">×</button></div></div>`).join('') + '<label class="up"><span id="upT">Subir fotos</span><input type="file" id="eFot" accept="image/*" multiple aria-label="Subir fotos"></label>'; };
const chips = () => {
  $('tal').innerHTML = ed.tallas.map((t, i) => `<div class="abar"><button class="lnk" type="button" data-a="tHay" data-i="${i}"><b>${esc(t.n)}</b>: ${t.hay ? 'disponible' : 'agotada'}</button><button class="ic" type="button" data-a="tQuita" data-i="${i}" aria-label="Quitar talla ${esc(t.n)}">×</button></div>`).join('');
  $('col').innerHTML = ed.colores.map((c, i) => `<div class="abar"><b>${esc(c)}</b><button class="ic" type="button" data-a="cQuita" data-i="${i}" aria-label="Quitar color ${esc(c)}">×</button></div>`).join('');
};
const partes = id => { const v = $(id).value.split(',').map(s => s.trim()).filter(Boolean); $(id).value = ''; return v; };
const masTalla = () => { partes('eTal').forEach(n => { if (!ed.tallas.some(t => t.n.toLowerCase() === n.toLowerCase())) ed.tallas.push({ n, hay: true }); }); chips(); };
const masColor = () => { partes('eCol').forEach(n => { if (!ed.colores.some(c => c.toLowerCase() === n.toLowerCase())) ed.colores.push(n); }); chips(); };

// Reduce cada foto antes de subirla: carga rápido y no gasta datos del cliente.
async function reducir(file) {
  const u = URL.createObjectURL(file), i = new Image();
  try {
    i.src = u; await i.decode().catch(() => { throw new Error(`No se pudo leer ${file.name}. Prueba con JPG o PNG.`); });
    const max = Datos.real ? 1400 : 700, k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('No se pudo procesar la foto.')), 'image/jpeg', .82));
  } finally { URL.revokeObjectURL(u); }
}
const subir = async f => { const u = await Datos.subirFoto(await reducir(f)); nuevas.push(u); return u; };
// Borra solo fotos que ninguna prenda ni la portada usan. Si falla, no afecta lo guardado.
const limpiar = async urls => { const uso = new Set([...l.flatMap(p => p.fotos), aj.portada]); try { await Datos.borrarFotos(urls.filter(u => !uso.has(u))); } catch (e) { console.warn(e); } };

function ajustes() {
  vista = 'ajustes'; nuevas = [];
  const c = (id, t, k, x = '') => `<label>${t}<input id="${id}" value="${esc(aj[k])}" ${x}></label>`;
  A.innerHTML = barra('Datos de la tienda') + `<form class="ed" id="fAj" novalidate>${c('jWa', 'WhatsApp de pedidos, con indicativo (57…)', 'whatsapp', 'inputmode="tel"')}${c('jNom', 'Nombre de la tienda', 'nombre')}${c('jTit', 'Título de la portada', 'titulo')}${c('jTex', 'Texto de la portada', 'texto')}
  <div><span class="lab">Foto de la portada</span><div class="phs"><div class="ph" id="jPort">${img(aj.portada)}</div><label class="up"><span>Cambiar foto</span><input type="file" id="jFot" accept="image/*" aria-label="Cambiar foto de portada"></label></div></div>
  ${c('jEnv', 'Información de envíos', 'envio')}${c('jIg', 'Usuario de Instagram', 'instagram')}<p class="err" id="jErr" role="alert"></p><div class="save"><button class="btn red">Guardar</button><button class="btn line" type="button" data-a="cancelar">Cancelar</button></div></form>`;
  scrollTo(0, 0);
}

const acciones = {
  abrir, ajustes, masTalla, masColor,
  salir: () => hacer(async () => { await Datos.salir(); login(); }),
  nueva() { nuevas = []; ed = { esNueva: true, id: crypto.randomUUID?.() || 'p' + Date.now(), nombre: '', categoria: '', precio: null, precio_antes: null, fotos: [], tallas: ['S', 'M', 'L', 'XL'].map(n => ({ n, hay: true })), colores: [], descripcion: '', visible: true, posicion: Math.min(0, ...l.map(p => p.posicion ?? 0)) - 1 }; editor(); },
  editar(id) { nuevas = []; ed = structuredClone(l.find(p => p.id === id)); editor(); },
  cancelar: () => hacer(async () => { const n = nuevas; nuevas = []; lista(); await limpiar(n); }),
  borrar(id) { const p = l.find(x => x.id === id); preguntar(`¿Eliminar “${p.nombre}”? No se puede deshacer.`, () => hacer(async () => { await Datos.borrarProducto(id); await traer(); lista(); await limpiar(p.fotos); aviso('Prenda eliminada'); })); },
  sube: id => mover(id, -1), baja: id => mover(id, 1),
  fIzq(_, i) { ed.fotos.splice(i - 1, 0, ...ed.fotos.splice(i, 1)); fotos(); },
  fQuita(_, i) { ed.fotos.splice(i, 1); fotos(); },
  tHay(_, i) { ed.tallas[i].hay = !ed.tallas[i].hay; chips(); },
  tQuita(_, i) { ed.tallas.splice(i, 1); chips(); },
  cQuita(_, i) { ed.colores.splice(i, 1); chips(); },
};
const mover = (id, d) => hacer(async () => { const n = [...l], i = n.findIndex(p => p.id === id); [n[i], n[i + d]] = [n[i + d], n[i]]; await Datos.ordenar(n); l = n; lista(); });
A.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !ocupado) acciones[b.dataset.a](b.closest('[data-id]')?.dataset.id, +b.dataset.i); });
A.addEventListener('keydown', e => { if (e.key === 'Enter' && ['eTal', 'eCol'].includes(e.target.id)) { e.preventDefault(); e.target.id === 'eTal' ? masTalla() : masColor(); } });
A.addEventListener('input', e => { if (e.target.matches('.pr,#ePre,#eAnt')) e.target.value = miles(num(e.target.value)); });
A.addEventListener('change', e => {
  const t = e.target, id = t.closest('[data-id]')?.dataset.id;
  if (id) hacer(async () => {
    const p = structuredClone(l.find(x => x.id === id));
    if (t.matches('.pr')) p.precio = num(t.value); else p.visible = t.checked;
    try { await Datos.guardarProducto(p); l[l.findIndex(x => x.id === id)] = p; aviso('Guardado'); } catch (x) { lista(); throw x; }
  });
  if (t.id === 'eFot') hacer(async () => { $('upT').textContent = 'Subiendo…'; try { for (const f of [...t.files]) ed.fotos.push(await subir(f)); } finally { if (vista === 'editor') fotos(); } });
  if (t.id === 'jFot' && t.files[0]) hacer(async () => { const u = await subir(t.files[0]); $('jPort').innerHTML = img(u); $('jPort').dataset.u = u; });
});
A.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target.id;
  if (f === 'fLogin') hacer(async () => { $('aErr').textContent = ''; try { await Datos.entrar($('aMail').value.trim(), $('aPass').value); } catch (x) { $('aErr').textContent = x.message; return; } await abrir(); });
  if (f === 'fProd') {
    if (ocupado) return aviso('Espera a que terminen de subir las fotos.');
    masTalla(); masColor();
    const v = i => $(i).value.trim();
    if (!v('eNom')) { $('eErr').textContent = 'Escribe el nombre de la prenda.'; return $('eNom').focus(); }
    const { esNueva, ...p } = ed;
    Object.assign(p, { nombre: v('eNom'), precio: num(v('ePre')), precio_antes: num(v('eAnt')), categoria: v('eCat'), descripcion: v('eDes'), visible: $('eVis').checked });
    hacer(async () => { const antes = l.find(x => x.id === p.id)?.fotos || []; await Datos.guardarProducto(p); await traer(); lista(); aviso('Prenda guardada'); await limpiar([...antes, ...nuevas]); nuevas = []; });
  }
  if (f === 'fAj') {
    if (ocupado) return aviso('Espera a que termine de subir la foto.');
    const v = i => $(i).value.trim(), wa = v('jWa').replace(/\D/g, '');
    if (wa.length < 11 || wa.length > 15) { $('jErr').textContent = 'Escribe el WhatsApp con indicativo, por ejemplo 57 y luego el celular.'; return $('jWa').focus(); }
    const n = { ...aj, whatsapp: wa, nombre: v('jNom'), titulo: v('jTit'), texto: v('jTex'), envio: v('jEnv'), instagram: v('jIg').replace(/^@/, ''), portada: $('jPort').dataset.u || aj.portada };
    hacer(async () => { const antes = aj.portada; await Datos.guardarAjustes(n); aj = n; lista(); aviso('Datos guardados'); await limpiar([antes, ...nuevas]); nuevas = []; });
  }
});
window.Panel = { abrir };
}
