import { $ } from '../ui/dom.js';
import { datos } from '../datos/index.js';
import { aNumero } from '../dominio/texto.js';
import { codigoCupon } from '../dominio/cupon.js';
import { P, acciones, formularios, cambios, hacer, traer, ir, valor } from './base.js';
import { miles } from './prendas.js';
import './equipos.js';
import './cupones.js';
import './ajustes.js';

function entrada() {
  P.raiz.innerHTML = `<form class="login" id="fEntrar"><h1>Entrar al panel</h1><label>Correo<input id="aMail" type="email" autocomplete="username"></label><label>Contraseña<input id="aPass" type="password" autocomplete="current-password"></label><p class="err" id="aErr" role="alert"></p><button class="btn red">Entrar</button><a href="#">Volver a la tienda</a></form>`;
}
formularios.fEntrar = () => hacer(async () => {
  $('aErr').textContent = '';
  try { await datos.entrar(valor('aMail'), $('aPass').value); } catch (e) { $('aErr').textContent = e.message; return; }
  await abrir();
});
acciones.salir = () => hacer(async () => { await datos.salir(); entrada(); });
acciones.abrir = () => abrir();

async function abrir() {
  P.raiz.innerHTML = '<p>Cargando…</p>';
  try {
    if (!(await datos.esAdmin())) return entrada();
    await traer(); if (location.hash === '#admin') ir('prendas');
  } catch (e) { console.error(e); P.raiz.innerHTML = '<p>No se pudo abrir el panel.</p><p><button class="btn" type="button" data-a="abrir">Intentar de nuevo</button></p>'; }
}
export function abrirPanel(raiz) {
  if (!P.raiz) {
    P.raiz = raiz;
    raiz.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) acciones[b.dataset.a](b); });
    raiz.addEventListener('change', e => { const f = cambios[e.target.dataset.c]; if (f) f(e.target); });
    raiz.addEventListener('submit', e => { e.preventDefault(); formularios[e.target.id](); });
    raiz.addEventListener('input', e => { const t = e.target; if ('miles' in t.dataset) t.value = miles(aNumero(t.value)); if ('codigo' in t.dataset) t.value = codigoCupon(t.value); });
    raiz.addEventListener('keydown', e => { const a = { eTal: 'masTalla', eCol: 'masColor' }[e.target.id]; if (e.key === 'Enter' && a) { e.preventDefault(); acciones[a](); } });
  }
  abrir();
}
