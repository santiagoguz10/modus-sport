import { nuevaLinea } from '../dominio/pedido.js';
import { recordado } from '../ui/dom.js';
export const estado = {
  productos: [], equipos: [], ajustes: {}, equipo: '', busqueda: '', cupon: null,
  lineas: recordado('modus-carrito', []).map(nuevaLinea),
};
export const visibles = () => estado.productos.filter(p => p.visible);
export const producto = id => estado.productos.find(p => p.id === id);
