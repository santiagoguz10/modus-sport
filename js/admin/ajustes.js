import { $, esc, aviso } from '../ui/dom.js';
import { datos } from '../datos/index.js';
import { soloDigitos } from '../dominio/texto.js';
import { P, vistas, formularios, cambios, hacer, pantalla, ir, valor, error } from './base.js';
import { subir, limpiar } from './fotos.js';

const GRUPOS = [
  ['Contacto', [['whatsapp', 'WhatsApp de pedidos, con indicativo (57…)', 'inputmode="tel"'], ['instagram', 'Usuario de Instagram'], ['direccion', 'Dirección', 'placeholder="Calle, número, barrio y ciudad"'], ['horario', 'Horario', 'placeholder="Lun a sáb, 10:00 a. m. a 7:00 p. m."'], ['correo', 'Correo', 'type="email"'], ['envio', 'Información de envíos']]],
  ['Portada', [['nombre', 'Nombre de la tienda'], ['titulo', 'Título'], ['texto', 'Texto']]],
];
let portada;
vistas.ajustes = () => {
  portada = P.ajustes.portada;
  pantalla('ajustes', `<form id="fAjustes" novalidate>${GRUPOS.map(([t, l]) => `<h2 class="gt">${t}</h2>${t === 'Contacto' ? '<p class="small">Lo que dejes vacío no aparece en la tienda.</p>' : ''}${l.map(([k, n, x = '']) => `<label>${n}<input id="j-${k}" value="${esc(P.ajustes[k])}" ${x}></label>`).join('')}`).join('')}
  <div><b>Foto de portada</b><div class="phs"><div class="ph" id="jFoto"><img src="${esc(portada)}" alt=""></div><label class="up"><span>Cambiar foto</span><input type="file" data-c="portada" accept="image/*" aria-label="Cambiar foto de portada"></label></div></div>
  <p class="err" id="jErr" role="alert"></p><div class="save"><button class="btn red">Guardar</button></div></form>`);
};
cambios.portada = t => t.files[0] && hacer(async () => { portada = await subir(t.files[0]); if ($('jFoto')) $('jFoto').innerHTML = `<img src="${esc(portada)}" alt="">`; });
formularios.fAjustes = () => {
  const n = { ...P.ajustes, portada, ...Object.fromEntries(GRUPOS.flatMap(g => g[1]).map(([k]) => [k, valor('j-' + k)])) };
  n.whatsapp = soloDigitos(n.whatsapp); n.instagram = n.instagram.replace(/^@/, '');
  if (n.whatsapp.length < 11 || n.whatsapp.length > 15) return error('jErr', 'Escribe el WhatsApp con indicativo: 57 y luego el celular.', 'j-whatsapp');
  if (!n.nombre) return error('jErr', 'Escribe el nombre de la tienda.', 'j-nombre');
  hacer(async () => { const antes = P.ajustes.portada; await datos.guardarAjustes(n); P.ajustes = n; ir('ajustes'); aviso('Datos guardados'); await limpiar([antes]); });
};
