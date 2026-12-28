import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBudget } from '../src/budget.js';
import { parseModelJson, normalize, extractRequest } from '../src/extract.js';

const base = { cliente: { nombre: 'Ana', ciudad: null }, calidad: 'media', faltan: [], estancias: [] };

test('calcula líneas, IVA y total', () => {
  const b = buildBudget({ ...base, estancias: [{ nombre: 'baño', tipo: 'baño', m2: 6, trabajos: [{ tipo: 'alicatado', unidades: null }, { tipo: 'sanitarios', unidades: 2 }] }] });
  assert.deepEqual(b.lineas.map((l) => l.importe), [570, 2800]);
  assert.equal(b.subtotal, 3370);
  assert.equal(b.iva, 707.7);
  assert.equal(b.total, 4077.7);
  assert.equal(b.parcial, false);
});

test('la calidad ajusta el precio', () => {
  const rooms = [{ nombre: 'salón', tipo: 'salon', m2: 10, trabajos: [{ tipo: 'pintura', unidades: null }] }];
  assert.equal(buildBudget({ ...base, calidad: 'alta', estancias: rooms }).subtotal, 243);
  assert.equal(buildBudget({ ...base, calidad: 'basica', estancias: rooms }).subtotal, 144);
});

test('sin m² no inventa importe: pregunta al cliente', () => {
  const b = buildBudget({ ...base, estancias: [{ nombre: 'cocina', tipo: 'cocina', m2: null, trabajos: [{ tipo: 'suelo', unidades: null }, { tipo: 'pintura', unidades: null }] }] });
  assert.equal(b.lineas.length, 0);
  assert.equal(b.parcial, true);
  assert.deepEqual(b.preguntas, ['¿Cuántos m² tiene cocina?']);
});

test('lee JSON aunque venga con cercas de código o texto alrededor', () => {
  assert.deepEqual(parseModelJson('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(parseModelJson('Aquí tienes: {"a":1} Saludos'), { a: 1 });
  assert.throws(() => parseModelJson('no puedo'));
});

test('descarta lo que no encaja en el esquema', () => {
  const n = normalize({ cliente: { nombre: 5 }, calidad: 'lujo', faltan: ['¿Fecha?', 3],
    estancias: [{ nombre: 'baño', tipo: 'spa', m2: -4, trabajos: [{ tipo: 'piscina' }, { tipo: 'pintura', unidades: 'dos' }] }, { tipo: 'cocina', trabajos: [{ tipo: '__proto__' }] }] });
  assert.deepEqual(n, { cliente: { nombre: null, ciudad: null }, calidad: null, faltan: ['¿Fecha?'],
    estancias: [{ nombre: 'baño', tipo: 'otro', m2: null, trabajos: [{ tipo: 'pintura', unidades: null }] }] });
});

test('extractRequest envía la clave en la cabecera y normaliza la respuesta', async () => {
  let seen;
  const fetchImpl = async (url, init) => { seen = { url, init }; return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: '{"calidad":"alta","estancias":[{"nombre":"baño","tipo":"baño","m2":5,"trabajos":[{"tipo":"suelo"}]}]}' }] } }] }) }; };
  const r = await extractRequest('Quiero cambiar el suelo del baño', { apiKey: 'k', model: 'm-1', fetchImpl });
  assert.equal(r.calidad, 'alta');
  assert.equal(r.estancias[0].m2, 5);
  assert.ok(seen.url.endsWith('/models/m-1:generateContent'));
  assert.equal(seen.init.headers['x-goog-api-key'], 'k');
  assert.ok(!seen.url.includes('k='));
});

test('sin clave falla con un mensaje claro', async () => {
  await assert.rejects(() => extractRequest('texto de prueba', {}), /GEMINI_API_KEY/);
});

test('no repite la pregunta de los metros si el modelo ya la hizo', () => {
  const b = buildBudget({ ...base, faltan: ['¿Cuántos metros cuadrados tiene la cocina?'], estancias: [{ nombre: 'cocina', tipo: 'cocina', m2: null, trabajos: [{ tipo: 'suelo', unidades: null }] }] });
  assert.deepEqual(b.preguntas, ['¿Cuántos metros cuadrados tiene la cocina?']);
});

test('callGemini reintenta cuando Gemini responde 503', async () => {
  let calls = 0;
  const fetchImpl = async () => (++calls < 3
    ? { ok: false, status: 503, text: async () => 'ocupado' }
    : { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: '{"estancias":[]}' }] } }] }) });
  const r = await extractRequest('Quiero cambiar el suelo del baño', { apiKey: 'k', fetchImpl, retryDelayMs: 1 });
  assert.equal(calls, 3);
  assert.deepEqual(r.estancias, []);
});

test('los ejemplos grabados producen un borrador sin llamar a Gemini', async () => {
  const { EJEMPLOS } = await import('../public/ejemplos.js');
  assert.equal(EJEMPLOS.length, 3);
  const totals = EJEMPLOS.map((e) => buildBudget(normalize(e.solicitud)).total);
  assert.deepEqual(totals, [3146, 3283.46, 0]);
});
