import { $, esc } from '../ui/dom.js';
import { iconos } from '../ui/iconos.js';
import { telefono } from '../dominio/texto.js';
import { enlaceWhatsApp } from '../dominio/pedido.js';
import { estado } from './estado.js';

export function pintarContacto() {
  const a = estado.ajustes, ig = String(a.instagram || '').replace(/[^\w.]/g, '');
  const wa = esc(enlaceWhatsApp(a.whatsapp, `Hola ${a.nombre} 👋 Tengo una pregunta.`));
  $('flotante').href = enlaceWhatsApp(a.whatsapp, `Hola ${a.nombre} 👋 Tengo una pregunta.`);
  $('redes').innerHTML = `<a class="red-wa" href="${wa}" target="_blank" rel="noopener">${iconos.whatsapp}<span><b>WhatsApp</b>${esc(telefono(a.whatsapp))}</span></a>`
    + (ig ? `<a class="red-ig" href="https://www.instagram.com/${ig}" target="_blank" rel="noopener">${iconos.instagram}<span><b>Instagram</b>@${ig}</span></a>` : '');
  const filas = [
    ['lugar', a.direccion, a.direccion && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.direccion)}`], ['reloj', a.horario],
    ['correo', a.correo, a.correo && `mailto:${a.correo}`], ['envio', a.envio],
  ].filter(f => f[1]);
  $('datosContacto').innerHTML = filas.map(([i, t, h]) => `<li>${iconos[i]}${h ? `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}</a>` : `<span>${esc(t)}</span>`}</li>`).join('');
  $('derechos').textContent = `${a.nombre} © ${new Date().getFullYear()}`;
}
