export const pesos = n => '$' + Math.round(n).toLocaleString('es-CO');
export const sinTildes = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const paraBuscar = s => sinTildes(s).toLowerCase().trim();
export const soloDigitos = s => String(s ?? '').replace(/\D/g, '');
export const aNumero = s => { const d = soloDigitos(s); return d ? Number(d) : null; };
export const telefono = s => { const m = soloDigitos(s).match(/^57(\d{3})(\d{3})(\d{4})$/); return m ? `+57 ${m[1]} ${m[2]} ${m[3]}` : '+' + soloDigitos(s); };
