import { $, transicion } from './ui/dom.js';
import { iconos } from './ui/iconos.js';
import { datos } from './datos/index.js';
import { estado } from './tienda/estado.js';
import { iniciarCatalogo, pintarCatalogo } from './tienda/catalogo.js';
import { iniciarDetalle } from './tienda/detalle.js';
import { iniciarCarrito, pintarCarrito, revisarCupon } from './tienda/carrito.js';
import { pintarContacto } from './tienda/contacto.js';

async function cargar() {
  try {
    const [productos, equipos, ajustes] = await Promise.all([datos.productos(), datos.equipos(), datos.ajustes()]);
    Object.assign(estado, { productos, equipos, ajustes });
    $('marca').textContent = ajustes.nombre; $('titulo').textContent = ajustes.titulo; $('texto').textContent = ajustes.texto; $('portada').src = ajustes.portada;
    pintarCatalogo(); pintarCarrito(); pintarContacto(); revisarCupon();
  } catch (e) {
    console.error(e);
    $('grupos').innerHTML = '<div class="empty"><p>No pudimos cargar las prendas.</p><button type="button" class="btn" id="reintentar">Intentar de nuevo</button></div>';
    $('reintentar').onclick = cargar;
  }
}
let enPanel = false;
async function ruta() {
  const admin = location.hash === '#admin';
  if (admin === enPanel) return;
  enPanel = admin;
  if (admin) { const { abrirPanel } = await import('./admin/index.js'); await transicion(() => mostrar(true)); abrirPanel($('panel')); }
  else { await transicion(() => { mostrar(false); $('panel').innerHTML = ''; }); cargar(); }
}
function mostrar(admin) { $('panel').hidden = !admin; $('tienda').hidden = admin; $('abrirCarrito').hidden = admin; $('flotante').hidden = admin; scrollTo({ top: 0, behavior: 'instant' }); }

document.querySelectorAll('[data-icono]').forEach(e => { e.insertAdjacentHTML('afterbegin', iconos[e.dataset.icono]); });
iniciarCatalogo(); iniciarDetalle(); iniciarCarrito();
$('subir').addEventListener('click', () => scrollTo({ top: 0 }));
addEventListener('hashchange', ruta);
cargar(); ruta();
