// Una prenda. estampado_nombre / estampado_numero: null = no se ofrece; número = lo que cuesta (0 = gratis).
export const normalizar = p => ({
  categoria: '', descripcion: '', precio: null, precio_antes: null, equipo_id: null, estampado_nombre: null, estampado_numero: null, visible: true, ...p,
  fotos: p.fotos ?? [], tallas: p.tallas ?? [], colores: p.colores ?? [],
});
export const disponible = p => !p.tallas.length || p.tallas.some(t => t.hay);
export const admiteEstampado = p => p.estampado_nombre != null || p.estampado_numero != null;
export const enOferta = p => p.precio != null && p.precio_antes > p.precio;

export const MAX_NOMBRE = 14;
export const limpiarNombre = s => String(s ?? '').toLocaleUpperCase('es').replace(/[^\p{L} .'-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, MAX_NOMBRE);
export const limpiarNumero = s => String(s ?? '').replace(/\D/g, '').slice(0, 2); // 0 a 99; "00" y "9" se respetan tal cual

// Agrupa por equipo en el orden de los equipos; lo que no tenga equipo queda al final.
export function porEquipo(productos, equipos) {
  const ids = new Set(equipos.map(e => e.id));
  return [...equipos.map(e => ({ equipo: e, prendas: productos.filter(p => p.equipo_id === e.id) })),
    { equipo: { id: '', nombre: 'Otras prendas', color: '#111111' }, prendas: productos.filter(p => !ids.has(p.equipo_id)) }].filter(g => g.prendas.length);
}
