// Repositorio de muestra: guarda solo en este navegador.
import { AJUSTES, EQUIPOS, PRODUCTOS, CUPONES } from './muestra.js';
import { normalizar } from '../dominio/producto.js';
import { estadoCupon } from '../dominio/cupon.js';

const CLAVE = 'modus-muestra';
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
const guardar = cambios => { try { localStorage.setItem(CLAVE, JSON.stringify({ ...leer(), ...cambios })); } catch { throw new Error('No se pudo guardar. En modo de muestra caben pocas fotos.'); } };
const poner = (l, x, alFinal) => l.some(y => y.id === x.id) ? l.map(y => y.id === x.id ? x : y) : alFinal ? [...l, x] : [x, ...l];

export const demo = {
  real: false,
  // Las prendas guardadas por la versión anterior no tenían equipo.
  productos: async () => (leer().productos || PRODUCTOS).map(p => normalizar({ ...structuredClone(p), equipo_id: p.equipo_id === undefined && /^m\d$/.test(p.id) ? 'e1' : p.equipo_id })),
  equipos: async () => leer().equipos || structuredClone(EQUIPOS),
  cupones: async () => leer().cupones || structuredClone(CUPONES),
  ajustes: async () => ({ ...AJUSTES, ...leer().ajustes }),
  async guardarProducto(x) { guardar({ productos: poner(await this.productos(), x) }); },
  async borrarProducto(id) { guardar({ productos: (await this.productos()).filter(x => x.id !== id) }); },
  async ordenarProductos(l) { guardar({ productos: l }); },
  async guardarEquipo(x) { guardar({ equipos: poner(await this.equipos(), x, true) }); },
  async borrarEquipo(id) { guardar({ equipos: (await this.equipos()).filter(x => x.id !== id) }); },
  async ordenarEquipos(l) { guardar({ equipos: l }); },
  async guardarCupon(x) { guardar({ cupones: poner(await this.cupones(), x) }); },
  async borrarCupon(id) { guardar({ cupones: (await this.cupones()).filter(x => x.id !== id) }); },
  async validarCupon(codigo) { return (await this.cupones()).find(c => c.codigo === codigo && estadoCupon(c) === 'Activo') || null; },
  async guardarAjustes(a) { guardar({ ajustes: a }); },
  subirFoto: blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('No se pudo leer la foto.')); r.readAsDataURL(blob); }),
  borrarFotos: async () => {},
  esAdmin: async () => true,
};
