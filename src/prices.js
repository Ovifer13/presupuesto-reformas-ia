// Tarifas ILUSTRATIVAS para la demo. En un caso real vendrían de la base de datos de la empresa.
export const QUALITY = { basica: 0.8, media: 1, alta: 1.35 };
export const VAT = 0.21;

// unit: 'm2' se multiplica por los metros de la estancia; 'ud' por las unidades indicadas (1 si no se indican).
export const WORKS = {
  demolicion: { label: 'Demolición y retirada de escombros', unit: 'm2', price: 35 },
  alicatado: { label: 'Alicatado de paredes', unit: 'm2', price: 95 },
  suelo: { label: 'Suelo nuevo', unit: 'm2', price: 60 },
  pintura: { label: 'Pintura', unit: 'm2', price: 18 },
  fontaneria: { label: 'Instalación de fontanería', unit: 'm2', price: 70 },
  electricidad: { label: 'Instalación eléctrica', unit: 'm2', price: 45 },
  mobiliario_cocina: { label: 'Mobiliario de cocina', unit: 'm2', price: 320 },
  sanitarios: { label: 'Sanitarios y grifería', unit: 'ud', price: 1400 },
  ventanas: { label: 'Ventanas', unit: 'ud', price: 650 },
};
export const ROOMS = ['baño', 'cocina', 'salon', 'dormitorio', 'otro'];
