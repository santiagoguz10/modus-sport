import test from 'node:test';
import assert from 'node:assert/strict';
import { agregar, cambiarCantidad, nuevaLinea, totales, valida, mensaje, falta } from '../js/dominio/pedido.js';
import { normalizar, limpiarNombre, limpiarNumero, porEquipo } from '../js/dominio/producto.js';
import { codigoCupon, estadoCupon, errorCupon, hoy } from '../js/dominio/cupon.js';

const A = normalizar({ id: 'a', nombre: 'Camiseta', precio: 100000, tallas: [{ n: 'M', hay: true }, { n: 'L', hay: false }], estampado_nombre: 15000, estampado_numero: 10000 });
const B = normalizar({ id: 'b', nombre: 'Chaqueta' });
const buscar = id => ({ a: A, b: B })[id];
const l = x => nuevaLinea({ id: 'a', talla: 'M', ...x });

test('junta líneas iguales y separa estampados distintos', () => {
  let c = agregar([], l()); c = agregar(c, l({ cant: 2 })); c = agregar(c, l({ numero: '9' }));
  assert.deepEqual(c.map(x => x.cant), [3, 1]);
  assert.equal(cambiarCantidad(c, 1, -1).length, 1);
});
test('cobra nombre y número por separado, por unidad', () => {
  const t = x => totales([l(x)], buscar).total;
  assert.equal(t({}), 100000); assert.equal(t({ nombre: 'ANA' }), 115000); assert.equal(t({ numero: '00' }), 110000); assert.equal(t({ nombre: 'ANA', numero: '0', cant: 2 }), 250000);
});
test('aplica el cupón al total con estampado', () => assert.deepEqual(totales([l({ nombre: 'ANA' })], buscar, { porcentaje: 20 }), { subtotal: 115000, descuento: 23000, total: 92000, porConfirmar: false }));
test('no inventa precio si falta', () => assert.equal(totales([l(), nuevaLinea({ id: 'b' })], buscar).porConfirmar, true));
test('descarta líneas que ya no se pueden pedir', () => {
  assert.ok(valida(l({ nombre: 'ANA' }), A)); assert.ok(!valida(l({ talla: 'L' }), A)); assert.ok(!valida(l({ nombre: 'ANA' }), { ...A, estampado_nombre: null })); assert.ok(!valida(l(), undefined)); assert.ok(!valida(l(), { ...A, visible: false }));
});
test('limpia nombre y número', () => {
  assert.equal(limpiarNombre('peña 10!'), 'PEÑA '); assert.equal(limpiarNumero('123'), '12'); assert.equal(limpiarNumero('00'), '00'); assert.equal(limpiarNumero('-9'), '9');
});
test('mensaje completo', () => assert.equal(mensaje({ tienda: 'Modus', lineas: [l({ nombre: 'ANA', numero: '9' })], buscar, cupon: { codigo: 'NAVIDAD', porcentaje: 10 }, cliente: { nombre: 'Ana', recoge: true } }),
  'Hola Modus 👋 Quiero hacer este pedido:\n\n• 1 × Camiseta, talla M: $125.000\n   Estampado: nombre ANA (+$15.000), número 9 (+$10.000)\n\nSubtotal: $125.000\nCupón NAVIDAD (10 %): -$12.500\n*Total: $112.500*\n\nNombre: Ana\nEntrega: recojo en tienda'));
test('datos del cliente que faltan', () => { assert.equal(falta({ nombre: 'A' })[0], 'ciudad'); assert.equal(falta({ nombre: 'A', recoge: true }), null); });
test('cupones', () => {
  assert.equal(codigoCupon('Navidad Cardenal 20%'), 'NAVIDADCARDENAL20');
  const c = { codigo: 'ABC', porcentaje: 10, vence: '2026-12-31', activo: true };
  assert.equal(estadoCupon(c, '2026-12-31'), 'Activo'); assert.equal(estadoCupon(c, '2027-01-01'), 'Vencido'); assert.equal(estadoCupon({ ...c, activo: false }, '2026-12-01'), 'Pausado');
  assert.equal(errorCupon(c), ''); assert.ok(errorCupon({ ...c, porcentaje: 0 })); assert.ok(errorCupon({ ...c, vence: '' }));
  assert.equal(hoy(new Date('2027-01-01T03:00:00Z')), '2026-12-31');
});
test('agrupa por equipo', () => assert.deepEqual(porEquipo([{ id: 1, equipo_id: 'x' }, { id: 2, equipo_id: 'borrado' }], [{ id: 'v', nombre: 'Vacío' }, { id: 'x', nombre: 'X' }]).map(g => g.equipo.nombre), ['X', 'Otras prendas']));
