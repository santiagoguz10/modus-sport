// Repositorio real: Supabase. Los permisos viven en la base de datos, no aquí.
import { CONFIG } from '../../config.js';
import { AJUSTES } from './muestra.js';
import { normalizar } from '../dominio/producto.js';

let carga;
const cliente = () => carga ||= new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = 'lib/supabase.js';
  s.onload = () => ok(window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey));
  s.onerror = () => { carga = null; no(new Error('No se pudo cargar la conexión.')); };
  document.head.append(s);
});
const pedir = async f => { const { data, error } = await f(await cliente()); if (error) throw error; return data; };
const campos = (x, l) => Object.fromEntries(l.filter(c => x[c] !== undefined).map(c => [c, x[c]]));
const PRENDA = ['id', 'nombre', 'categoria', 'equipo_id', 'precio', 'precio_antes', 'estampado_nombre', 'estampado_numero', 'fotos', 'tallas', 'colores', 'descripcion', 'visible', 'posicion'];
const EQUIPO = ['id', 'nombre', 'color', 'posicion'];
const CUPON = ['id', 'codigo', 'porcentaje', 'vence', 'activo'];

// select().single() convierte en error un cambio que los permisos ignoraron.
const guardar = (tabla, x, l) => pedir(sb => sb.from(tabla).upsert(campos(x, l)).select('id').single());
const borrar = (tabla, id) => pedir(sb => sb.from(tabla).delete().eq('id', id).select('id').single());
const ordenar = (tabla, l) => Promise.all(l.map((x, i) => x.posicion === i ? null : pedir(sb => sb.from(tabla).update({ posicion: i }).eq('id', x.id).select('id').single()).then(() => { x.posicion = i; })));
const RUTA = '/public/fotos/';

export const nube = {
  real: true,
  productos: async () => (await pedir(sb => sb.from('productos').select('*').order('posicion').order('creado', { ascending: false }))).map(normalizar),
  equipos: () => pedir(sb => sb.from('equipos').select('*').order('posicion').order('nombre')),
  cupones: () => pedir(sb => sb.from('cupones').select('*').order('creado', { ascending: false })),
  ajustes: async () => ({ ...AJUSTES, ...(await pedir(sb => sb.from('ajustes').select('datos').eq('id', 1).maybeSingle()))?.datos }),
  guardarProducto: x => guardar('productos', x, PRENDA),
  borrarProducto: id => borrar('productos', id),
  ordenarProductos: l => ordenar('productos', l),
  guardarEquipo: x => guardar('equipos', x, EQUIPO),
  borrarEquipo: id => borrar('equipos', id),
  ordenarEquipos: l => ordenar('equipos', l),
  guardarCupon: x => guardar('cupones', x, CUPON),
  borrarCupon: id => borrar('cupones', id),
  validarCupon: async codigo => (await pedir(sb => sb.rpc('validar_cupon', { p_codigo: codigo })))[0] || null,
  guardarAjustes: a => pedir(sb => sb.from('ajustes').upsert({ id: 1, datos: a }).select('id').single()),
  async subirFoto(blob) {
    const n = crypto.randomUUID() + '.jpg';
    await pedir(sb => sb.storage.from('fotos').upload(n, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }));
    return (await cliente()).storage.from('fotos').getPublicUrl(n).data.publicUrl;
  },
  async borrarFotos(urls) { const n = urls.filter(u => u.includes(RUTA)).map(u => u.split(RUTA)[1]); if (n.length) await pedir(sb => sb.storage.from('fotos').remove(n)); },
  async esAdmin() { const { data } = await (await cliente()).auth.getSession(); return !!data.session && !!(await pedir(sb => sb.rpc('es_admin'))); },
  async entrar(email, password) {
    const { auth } = await cliente(), { error } = await auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Correo o contraseña incorrectos.' : 'No se pudo entrar: ' + error.message);
    if (!(await this.esAdmin())) { await auth.signOut(); throw new Error('Esta cuenta no tiene permiso de administrador.'); }
  },
  async salir() { await (await cliente()).auth.signOut(); },
};
