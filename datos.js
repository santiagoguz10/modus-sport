// Capa de datos: Supabase si hay configuración; si no, modo de muestra en este navegador.
{
const AJUSTES = {
  nombre: 'Modus Sport',
  whatsapp: '573238018691',
  titulo: 'La pasión se lleva puesta',
  texto: 'Camisetas y chaquetas de fútbol en Bogotá. Arma tu pedido y envíalo por WhatsApp.',
  portada: 'img/camiseta-campeones.jpg',
  envio: 'Pago contra entrega en Bogotá.',
  instagram: 'modus_sports',
};
const T = ['S', 'M', 'L', 'XL'].map(n => ({ n, hay: true }));
const p = (id, nombre, categoria, precio, foto, descripcion) =>
  ({ id, nombre, categoria, precio, precio_antes: null, fotos: ['img/' + foto + '.jpg'], tallas: T.map(t => ({ ...t })), colores: [], descripcion, visible: true });
const MUESTRA = [
  p('m1', 'Camiseta Santa Fe Campeones 2026-2', 'Camisetas', null, 'camiseta-campeones', 'La undécima. Blanca con mangas rojas y león dorado en la espalda.'),
  p('m2', 'Camiseta Santa Fe élite roja', 'Camisetas', 140000, 'camiseta-elite', 'Línea élite, con cuello tipo polo y hombros blancos.'),
  p('m3', 'Chaqueta Santa Fe', 'Chaquetas', 160000, 'chaqueta-santa-fe', 'Roja con franja blanca, cremallera completa y bolsillos.'),
  p('m4', 'Camiseta Víspera Cardenal', 'Camisetas', null, 'vispera-cardenal', 'Prenda navideña de colección, manga larga.'),
  p('m5', 'Camiseta Santa Fe Fagundez 9', 'Camisetas', null, 'camiseta-fagundez', 'Roja con laterales blancos, estampada con nombre y número.'),
];

const cfg = window.CONFIG || {};
const real = !!(cfg.supabaseUrl && cfg.supabaseKey);
let sb, listo;

const KEY = 'modus-muestra';
const leer = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const guardar = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { throw new Error('No se pudo guardar en este navegador. En modo de muestra caben pocas fotos.'); } };
const demo = {
  productos: async () => leer().productos || MUESTRA.map(x => structuredClone(x)),
  ajustes: async () => ({ ...AJUSTES, ...leer().ajustes }),
  async guardarProducto(x) {
    const l = await this.productos(), i = l.findIndex(y => y.id === x.id);
    i < 0 ? l.unshift(x) : l[i] = x;
    guardar({ ...leer(), productos: l });
  },
  async borrarProducto(id) { guardar({ ...leer(), productos: (await this.productos()).filter(x => x.id !== id) }); },
  async ordenar(l) { guardar({ ...leer(), productos: l }); },
  async guardarAjustes(a) { guardar({ ...leer(), ajustes: a }); },
  subirFoto: blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); }),
  borrarFotos: async () => {},
  esAdmin: async () => true,
};

const cliente = () => listo ||= new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = 'supabase.js';
  s.onload = () => ok(sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey));
  s.onerror = () => { listo = null; no(new Error('No se pudo cargar la conexión.')); };
  document.head.append(s);
});
const va = async q => { const { data, error } = await q; if (error) throw error; return data; };
const CAMPOS = ['id', 'nombre', 'categoria', 'precio', 'precio_antes', 'fotos', 'tallas', 'colores', 'descripcion', 'visible', 'posicion'];
const nube = {
  async productos() { await cliente(); return va(sb.from('productos').select('*').order('posicion').order('creado', { ascending: false })); },
  async ajustes() { await cliente(); const f = await va(sb.from('ajustes').select('datos').eq('id', 1).maybeSingle()); return { ...AJUSTES, ...f?.datos }; },
  async guardarProducto(x) {
    await cliente();
    const f = Object.fromEntries(CAMPOS.filter(c => x[c] !== undefined).map(c => [c, x[c]]));
    await va(sb.from('productos').upsert(f).select('id').single());
  },
  async borrarProducto(id) { await cliente(); await va(sb.from('productos').delete().eq('id', id).select('id').single()); },
  async ordenar(l) {
    await cliente();
    await Promise.all(l.map((x, i) => x.posicion === i ? null : va(sb.from('productos').update({ posicion: i }).eq('id', x.id).select('id').single()).then(() => { x.posicion = i; })));
  },
  async guardarAjustes(a) { await cliente(); await va(sb.from('ajustes').upsert({ id: 1, datos: a }).select('id').single()); },
  async subirFoto(blob) {
    await cliente();
    const n = crypto.randomUUID() + '.jpg';
    await va(sb.storage.from('fotos').upload(n, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }));
    return sb.storage.from('fotos').getPublicUrl(n).data.publicUrl;
  },
  async borrarFotos(urls) {
    const n = urls.filter(u => u.includes('/public/fotos/')).map(u => u.split('/public/fotos/')[1]);
    if (n.length) { await cliente(); await va(sb.storage.from('fotos').remove(n)); }
  },
  async esAdmin() {
    await cliente();
    const { data } = await sb.auth.getSession();
    return !!data.session && !!(await va(sb.rpc('es_admin')));
  },
  async entrar(email, password) {
    await cliente();
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Correo o contraseña incorrectos.' : 'No se pudo entrar: ' + error.message);
    if (!(await this.esAdmin())) { await sb.auth.signOut(); throw new Error('Esta cuenta no tiene permiso de administrador.'); }
  },
  async salir() { await cliente(); await sb.auth.signOut(); },
};
window.Datos = Object.assign(real ? nube : demo, { real });
}
