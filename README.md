# Borrador de presupuesto de reforma con Gemini

Demo: recibe la solicitud de un cliente en texto libre y devuelve un borrador de presupuesto y las preguntas pendientes.

![Borrador generado a partir de la solicitud de un cliente](docs/captura.png)

## Cómo funciona

1. El cliente escribe lo que quiere reformar.
2. Gemini extrae los datos: estancias, metros, trabajos, calidad y datos que faltan.
3. El código valida esa salida y descarta lo que no encaja en el esquema.
4. El presupuesto se calcula con reglas fijas y la tabla de tarifas de `src/prices.js`. El modelo nunca decide un importe.
5. Si falta un dato, no se inventa: se convierte en una pregunta para el cliente.

Las tarifas son ilustrativas. Sin dependencias: Node 20 o superior.

## Uso

```bash
cp .env.example .env    # y pon tu GEMINI_API_KEY (gratis en https://aistudio.google.com/apikey)
npm start               # http://localhost:4180
npm test
```

Sin clave, `DEMO_MOCK=1 npm start` enseña el flujo con una respuesta fija.

## Siguientes pasos

- Llevar el flujo a n8n: Webhook, nodo de Gemini, nodo Code con el cálculo y envío por correo o CRM.
- Tarifas reales desde la base de datos de la empresa.
- Generar el PDF del presupuesto.
