{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pesos = n => '$' + Number(n).toLocaleString('es-CO', { maximumFractionDigits: 0 });
const precio = p => p.precio == null ? 'Consultar precio' : pesos(p.precio);
const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let tt; const aviso = t => { $('toast').textContent = t; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 3000); };

let prods = [], aj = {}, cat = '', sel = {};
let cart = lee('modus-carrito', []);
const hayTallas = p => !p.tallas.length || p.tallas.some(t => t.hay);
const visibles = () => prods.filter(p => p.visible);
const foto = p => p.fotos[0] ? `<img src="${esc(p.fotos[0])}" alt="${esc(p.nombre)}" loading="lazy">` : '';
const vale = i => { const p = visibles().find(x => x.id === i.id); return p && (p.tallas.length ? p.tallas.some(t => t.n === i.talla && t.hay) : !i.talla) && (p.colores.length ? p.colores.includes(i.color) : !i.color) ? p : null; };

function pintar() {
  $('brandName').textContent = aj.nombre; $('heroTitle').textContent = aj.titulo; $('heroText').textContent = aj.texto;
  $('heroPic').src = aj.portada; $('shipText').textContent = aj.envio;
  const ig = String(aj.instagram || '').replace(/[^\w.]/g, '');
  $('contact').innerHTML = `<a href="https://wa.me/${esc(aj.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>` + (ig ? ` · <a href="https://www.instagram.com/${ig}" target="_blank" rel="noopener">Instagram</a>` : '');
  const cs = [...new Set(visibles().map(p => p.categoria).filter(Boolean))];
  if (!cs.includes(cat)) cat = '';
  $('cats').innerHTML = cs.length > 1 ? ['', ...cs].map(c => `<button type="button" data-cat="${esc(c)}" aria-pressed="${c === cat}">${esc(c || 'Todo')}</button>`).join('') : '';
  lista(); carrito();
}
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function lista() {
  const q = plano($('q').value.trim());
  const l = visibles().filter(p => (!cat || p.categoria === cat) && plano([p.nombre, p.categoria, p.descripcion].join(' ')).includes(q));
  $('grid').innerHTML = l.map(p => `<button type="button" class="card ${hayTallas(p) ? '' : 'out'}" data-p="${esc(p.id)}"><span class="pic">${foto(p)}${hayTallas(p) ? '' : '<span class="tag">Agotado</span>'}</span><span class="n">${esc(p.nombre)}</span><span class="price">${precio(p)}${p.precio_antes > p.precio && p.precio != null ? `<s>${pesos(p.precio_antes)}</s>` : ''}</span></button>`).join('')
    || `<p class="empty">${prods.length ? 'No encontramos prendas con esa búsqueda.' : 'Pronto habrá prendas aquí.'}</p>`;
}
function detalle(nuevo) {
  const p = prods.find(x => x.id === sel.id), d = $('prod');
  const ops = (tit, k, l) => l.length ? `<div><span class="lab">${tit}</span><div class="opts">${l.map(o => `<button type="button" data-op="${k}" data-v="${esc(o.n)}" aria-pressed="${sel[k] === o.n}" ${o.hay ? '' : 'disabled'}>${esc(o.n)}</button>`).join('')}</div></div>` : '';
  const info = `<h2>${esc(p.nombre)}</h2><p class="price">${precio(p)}</p>${p.descripcion ? `<p>${esc(p.descripcion)}</p>` : ''}
    ${ops('Talla', 'talla', p.tallas)}${ops('Color', 'color', p.colores.map(n => ({ n, hay: true })))}
    <div class="qty"><button type="button" data-q="-1" aria-label="Quitar una">−</button><span>${sel.cant}</span><button type="button" data-q="1" aria-label="Agregar una">+</button></div>
    <p class="err" id="pErr" role="alert"></p>
    <button type="button" class="btn red" id="add" ${hayTallas(p) ? '' : 'disabled'}>${hayTallas(p) ? 'Agregar al pedido' : 'Agotado'}</button>`;
  if (nuevo) { d.innerHTML = `<button class="x" type="button" data-close aria-label="Cerrar">×</button><div class="gal" tabindex="0">${p.fotos.map(f => `<img src="${esc(f)}" alt="${esc(p.nombre)}">`).join('')}</div><div class="info">${info}</div>`; d.showModal(); d.scrollTop = 0; }
  else d.querySelector('.info').innerHTML = info;
}
function carrito() {
  const fuera = cart.length; cart = cart.filter(vale);
  if (cart.length < fuera) aviso('Quitamos del pedido prendas que ya no están disponibles.');
  pon('modus-carrito', cart);
  $('cartCount').textContent = cart.reduce((s, i) => s + i.cant, 0);
  $('order').hidden = !cart.length;
  $('cartList').innerHTML = cart.map((i, n) => { const p = vale(i); return `<div class="item">${foto(p) || '<span></span>'}<div><strong>${esc(p.nombre)}</strong><div>${esc([i.talla && 'Talla ' + i.talla, i.color].filter(Boolean).join(', '))}</div><div>${p.precio == null ? 'Consultar precio' : pesos(p.precio * i.cant)}</div><div class="r"><div class="qty"><button type="button" data-n="${n}" data-c="-1" aria-label="Quitar una">−</button><span>${i.cant}</span><button type="button" data-n="${n}" data-c="1" aria-label="Agregar una">+</button></div><button type="button" class="lnk" data-del="${n}">Quitar</button></div></div></div>`; }).join('')
    || '<p class="empty">Aún no has agregado prendas.</p>';
  enlace();
}
const suma = () => cart.reduce((s, i) => s + (vale(i).precio || 0) * i.cant, 0);
const pendiente = () => cart.some(i => vale(i).precio == null);
function mensaje() {
  const v = id => $(id).value.trim(), envio = $('oShip').checked;
  return [`Hola ${aj.nombre} 👋 Quiero hacer este pedido:`, '',
    ...cart.map(i => { const p = vale(i); return `• ${i.cant} × ${p.nombre}${i.talla ? `, talla ${i.talla}` : ''}${i.color ? `, ${i.color}` : ''}: ${p.precio == null ? 'precio por confirmar' : pesos(p.precio * i.cant)}`; }), '',
    pendiente() ? (suma() ? `*Subtotal: ${pesos(suma())}* + prendas por confirmar` : '*Total por confirmar*') : `*Total: ${pesos(suma())}*`, '',
    `Nombre: ${v('oName')}`, envio ? `Entrega: ${v('oAddr')}, ${v('oCity')}` : 'Entrega: recojo en tienda', v('oNote') && `Nota: ${v('oNote')}`].filter((x, i, a) => !(x === '' && i === a.length - 1)).join('\n');
}
function enlace() {
  $('addr').hidden = !$('oShip').checked;
  if (!cart.length) return;
  $('totLabel').textContent = pendiente() && suma() ? 'Subtotal' : 'Total';
  $('tot').textContent = pendiente() ? (suma() ? pesos(suma()) + ' + por confirmar' : 'Por confirmar') : pesos(suma());
  $('send').href = `https://wa.me/${aj.whatsapp}?text=${encodeURIComponent(mensaje())}`;
}

const campos = ['oName', 'oCity', 'oAddr', 'oNote'];
const d0 = lee('modus-cliente', {}); campos.forEach(i => { $(i).value = d0[i] || ''; }); if (d0.pick) $('oPick').checked = true;
$('order').addEventListener('input', () => { pon('modus-cliente', { ...Object.fromEntries(campos.map(i => [i, $(i).value])), pick: $('oPick').checked }); $('oErr').textContent = ''; enlace(); });
$('order').addEventListener('submit', e => e.preventDefault());
$('send').addEventListener('click', e => {
  const falta = [['oName', 'tu nombre'], ...($('oShip').checked ? [['oCity', 'la ciudad'], ['oAddr', 'la dirección']] : [])].find(([i]) => !$(i).value.trim());
  if (falta) { e.preventDefault(); $('oErr').textContent = `Falta ${falta[1]}.`; $(falta[0]).focus(); }
});
$('q').addEventListener('input', lista);
$('cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; pintar(); } });
$('grid').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; const p = prods.find(x => x.id === b.dataset.p), t = p.tallas.filter(x => x.hay);
  sel = { id: p.id, cant: 1, talla: t.length === 1 ? t[0].n : '', color: p.colores.length === 1 ? p.colores[0] : '' }; detalle(true); });
$('prod').addEventListener('click', e => {
  const o = e.target.closest('[data-op]'), q = e.target.closest('[data-q]');
  if (o) { const { op, v } = o.dataset; sel[op] = v; detalle(); [...$('prod').querySelectorAll(`[data-op=${op}]`)].find(b => b.dataset.v === v)?.focus(); }
  if (q) { sel.cant = Math.min(99, Math.max(1, sel.cant + +q.dataset.q)); detalle(); $('prod').querySelector(`[data-q="${q.dataset.q}"]`).focus(); }
  if (e.target.id === 'add') {
    const p = prods.find(x => x.id === sel.id);
    if (p.tallas.length && !sel.talla) return void ($('pErr').textContent = 'Elige una talla.');
    if (p.colores.length && !sel.color) return void ($('pErr').textContent = 'Elige un color.');
    const ya = cart.find(i => i.id === sel.id && i.talla === sel.talla && i.color === sel.color);
    ya ? ya.cant = Math.min(99, ya.cant + sel.cant) : cart.push({ ...sel });
    carrito(); $('prod').close(); $('cart').showModal();
  }
});
$('cartList').addEventListener('click', e => {
  const q = e.target.closest('[data-c]'), x = e.target.closest('[data-del]');
  if (q) { const i = cart[q.dataset.n]; i.cant = Math.min(99, i.cant + +q.dataset.c); if (i.cant < 1) cart.splice(q.dataset.n, 1); carrito(); }
  if (x) { cart.splice(x.dataset.del, 1); carrito(); }
});
$('openCart').addEventListener('click', () => $('cart').showModal());
$('goCat').addEventListener('click', e => { e.preventDefault(); $('catalogo').scrollIntoView(); });
document.addEventListener('click', e => { if (e.target.closest('[data-close]') || (e.target.matches('dialog') && e.target.id !== 'ask' && fueraDe(e))) e.target.closest('dialog').close(); });
const fueraDe = e => { const r = e.target.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };

async function cargar() {
  try { [prods, aj] = await Promise.all([Datos.productos(), Datos.ajustes()]); pintar(); }
  catch (e) { console.error(e); $('heroTitle').textContent = 'Modus Sport'; $('grid').innerHTML = '<p class="empty">No pudimos cargar el catálogo. <button type="button" class="lnk" id="retry">Intentar de nuevo</button></p>'; $('retry').onclick = cargar; }
}
function ruta() {
  const a = location.hash === '#admin';
  $('admin').hidden = !a; $('shop').hidden = a; $('openCart').hidden = a;
  if (a) { scrollTo(0, 0); window.Panel.abrir(); } else if ($('admin').childElementCount) { $('admin').innerHTML = ''; cargar(); }
}
window.UI = { $, esc, pesos, aviso, cargar };
addEventListener('hashchange', ruta);
addEventListener('DOMContentLoaded', () => { cargar(); ruta(); });
}
