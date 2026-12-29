// Datos por defecto y catálogo de ejemplo para el modo de muestra.
export const AJUSTES = {
  nombre: 'Modus Sport', whatsapp: '573238018691', instagram: 'modus_sports',
  titulo: 'La pasión se lleva puesta', texto: 'Camisetas y chaquetas de tu equipo, con tu nombre y tu número.',
  portada: 'img/camiseta-campeones.jpg', envio: 'Pago contra entrega en Bogotá.',
  direccion: '', horario: '', correo: '',
};
export const EQUIPOS = [{ id: 'e1', nombre: 'Santa Fe', color: '#c9161c' }];
const tallas = ['S', 'M', 'L', 'XL'].map(n => ({ n, hay: true }));
const p = (id, nombre, categoria, precio, foto, descripcion, estampado = {}) => ({ id, nombre, categoria, precio, fotos: [`img/${foto}.jpg`], tallas, descripcion, equipo_id: 'e1', ...estampado });
const E = { estampado_nombre: 15000, estampado_numero: 10000 };
export const PRODUCTOS = [
  p('m1', 'Camiseta Santa Fe Campeones 2026-2', 'Camisetas', null, 'camiseta-campeones', 'La undécima. Blanca con mangas rojas y león dorado en la espalda.'),
  p('m2', 'Camiseta Santa Fe élite roja', 'Camisetas', 140000, 'camiseta-elite', 'Línea élite, con cuello tipo polo y hombros blancos.', E),
  p('m3', 'Chaqueta Santa Fe', 'Chaquetas', 160000, 'chaqueta-santa-fe', 'Roja con franja blanca, cremallera completa y bolsillos.'),
  p('m4', 'Camiseta Víspera Cardenal', 'Camisetas', 100000, 'vispera-cardenal', 'Prenda navideña de colección, manga larga.'),
  p('m5', 'Camiseta Santa Fe Fagundez 9', 'Camisetas', null, 'camiseta-fagundez', 'Roja con laterales blancos, estampada con nombre y número.'),
];
export const CUPONES = [{ id: 'c1', codigo: 'MODUS10', porcentaje: 10, vence: '2027-12-31', activo: true }];
