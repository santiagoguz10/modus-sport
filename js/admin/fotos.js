import { datos } from '../datos/index.js';
import { P } from './base.js';

// Reduce cada foto antes de subirla: carga rápido y no gasta datos del cliente.
async function reducir(archivo) {
  const url = URL.createObjectURL(archivo), i = new Image();
  try {
    i.src = url; await i.decode().catch(() => { throw new Error(`No se pudo leer ${archivo.name}. Prueba con JPG o PNG.`); });
    const k = Math.min(1, (datos.real ? 1400 : 700) / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('No se pudo procesar la foto.')), 'image/jpeg', .82));
  } finally { URL.revokeObjectURL(url); }
}
let nuevas = [];
export const subir = async f => { const u = await datos.subirFoto(await reducir(f)); nuevas.push(u); return u; };
// Borra las fotos que ya nadie usa. Si falla, no afecta lo guardado.
export async function limpiar(urls = []) {
  const uso = new Set([...P.productos.flatMap(p => p.fotos), P.ajustes.portada]), sobran = [...new Set([...urls, ...nuevas])].filter(u => !uso.has(u));
  nuevas = [];
  try { await datos.borrarFotos(sobran); } catch (e) { console.warn(e); }
}
