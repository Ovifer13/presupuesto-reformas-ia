import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { buildBudget } from './budget.js';
import { extractRequest, normalize } from './extract.js';

const root = fileURLToPath(new URL('..', import.meta.url));
if (existsSync(root + '.env')) {
  for (const line of readFileSync(root + '.env', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Z_]+)=(.+)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
  }
}
const { GEMINI_API_KEY, GEMINI_MODEL, DEMO_MOCK } = process.env;
const PORT = Number(process.env.PORT) || 4180;

// Modo de ejemplo (DEMO_MOCK=1): respuesta fija, para enseñar el flujo sin clave. No analiza el texto.
const MOCK = { cliente: { nombre: 'Marta', ciudad: 'Valencia' }, calidad: 'media', faltan: ['¿Para qué fecha quiere empezar la obra?'],
  estancias: [
    { nombre: 'baño', tipo: 'baño', m2: 6, trabajos: [{ tipo: 'demolicion' }, { tipo: 'alicatado' }, { tipo: 'fontaneria' }, { tipo: 'sanitarios', unidades: 1 }] },
    { nombre: 'cocina', tipo: 'cocina', m2: null, trabajos: [{ tipo: 'suelo' }, { tipo: 'mobiliario_cocina' }] } ] };

const send = (res, status, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(status, { 'content-type': type });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/') return send(res, 200, readFileSync(root + 'public/index.html', 'utf8'), 'text/html; charset=utf-8');
  if (req.method === 'GET' && req.url === '/ejemplos.js') return send(res, 200, readFileSync(root + 'public/ejemplos.js', 'utf8'), 'text/javascript; charset=utf-8');
  // La página lo consulta para saber si hay servidor; en la versión estática (GitHub Pages) no existe.
  if (req.method === 'GET' && req.url === '/api/estado') return send(res, 200, { servidor: true });
  if (req.method === 'POST' && req.url === '/api/presupuesto') {
    let body = '';
    for await (const chunk of req) { body += chunk; if (body.length > 20000) return send(res, 413, { error: 'Solicitud demasiado larga' }); }
    let text;
    try { text = JSON.parse(body).texto; } catch { return send(res, 400, { error: 'JSON no válido' }); }
    if (typeof text !== 'string' || text.trim().length < 10) return send(res, 400, { error: 'Describe la reforma con algo más de detalle' });
    try {
      const request = DEMO_MOCK === '1' ? normalize(MOCK) : await extractRequest(text, { apiKey: GEMINI_API_KEY, model: GEMINI_MODEL || undefined });
      return send(res, 200, { ejemplo: DEMO_MOCK === '1', solicitud: request, presupuesto: buildBudget(request) });
    } catch (err) {
      console.error(err);
      return send(res, 502, { error: err.message });
    }
  }
  send(res, 404, { error: 'No encontrado' });
});
server.listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}${DEMO_MOCK === '1' ? ' (modo de ejemplo, sin Gemini)' : ''}`));
