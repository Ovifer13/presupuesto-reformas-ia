import { QUALITY, VAT, WORKS } from './prices.js';

const round = (n) => Math.round(n * 100) / 100;

// El modelo solo extrae datos. Los importes se calculan aquí, con reglas fijas y comprobables.
export function buildBudget(request) {
  const factor = QUALITY[request.calidad] ?? QUALITY.media;
  const lines = [];
  let partial = false;
  const questions = [...request.faltan];
  for (const room of request.estancias) {
    for (const work of room.trabajos) {
      const def = WORKS[work.tipo];
      const quantity = def.unit === 'm2' ? room.m2 : (work.unidades ?? 1);
      if (quantity == null) {
        partial = true;
        const q = `¿Cuántos m² tiene ${room.nombre}?`;
        const asked = questions.some((x) => x.toLowerCase().includes(room.nombre.toLowerCase()) && /m²|m2|metros/i.test(x));
        if (!asked) questions.push(q);
        continue;
      }
      const unitPrice = round(def.price * factor);
      lines.push({ estancia: room.nombre, concepto: def.label, cantidad: quantity, unidad: def.unit, precio: unitPrice, importe: round(quantity * unitPrice) });
    }
  }
  if (!request.calidad) questions.push('¿Qué nivel de calidades busca: básica, media o alta?');
  const subtotal = round(lines.reduce((s, l) => s + l.importe, 0));
  const iva = round(subtotal * VAT);
  return { cliente: request.cliente, calidad: request.calidad ?? 'media', lineas: lines, subtotal, iva, total: round(subtotal + iva), preguntas: questions, parcial: partial };
}
