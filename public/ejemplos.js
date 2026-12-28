// Solicitudes de ejemplo. "solicitud" es la respuesta real de Gemini ya validada, grabada el 2026-12-28
// para que la versión en línea (sin servidor ni clave) pueda mostrar el flujo.
export const EJEMPLOS = [
  {
    "nombre": "Baño y cocina",
    "texto": "Hola, soy Marta, de Valencia. Quiero reformar el baño (unos 6 m2): tirar todo, alicatar, cambiar tuberías y poner sanitarios nuevos. También cambiar el suelo y los muebles de la cocina. Calidad media.",
    "solicitud": {
      "cliente": {
        "nombre": "Marta",
        "ciudad": "Valencia"
      },
      "calidad": "media",
      "estancias": [
        {
          "nombre": "baño",
          "tipo": "baño",
          "m2": 6,
          "trabajos": [
            {
              "tipo": "demolicion",
              "unidades": null
            },
            {
              "tipo": "alicatado",
              "unidades": null
            },
            {
              "tipo": "fontaneria",
              "unidades": null
            },
            {
              "tipo": "sanitarios",
              "unidades": null
            }
          ]
        },
        {
          "nombre": "cocina",
          "tipo": "cocina",
          "m2": null,
          "trabajos": [
            {
              "tipo": "suelo",
              "unidades": null
            },
            {
              "tipo": "mobiliario_cocina",
              "unidades": null
            }
          ]
        }
      ],
      "faltan": [
        "¿Cuántos metros cuadrados tiene la cocina?",
        "¿Qué tipo de suelo se desea para la cocina?"
      ]
    }
  },
  {
    "nombre": "Piso completo",
    "texto": "Buenas, soy Javier, de Alicante. Quiero pintar todo el piso: salón de 22 m2 y dos dormitorios de 12 y 10 m2. También cambiar 4 ventanas del salón. Algo económico.",
    "solicitud": {
      "cliente": {
        "nombre": "Javier",
        "ciudad": "Alicante"
      },
      "calidad": "basica",
      "estancias": [
        {
          "nombre": "salón",
          "tipo": "salon",
          "m2": 22,
          "trabajos": [
            {
              "tipo": "pintura",
              "unidades": null
            },
            {
              "tipo": "ventanas",
              "unidades": 4
            }
          ]
        },
        {
          "nombre": "dormitorio 1",
          "tipo": "dormitorio",
          "m2": 12,
          "trabajos": [
            {
              "tipo": "pintura",
              "unidades": null
            }
          ]
        },
        {
          "nombre": "dormitorio 2",
          "tipo": "dormitorio",
          "m2": 10,
          "trabajos": [
            {
              "tipo": "pintura",
              "unidades": null
            }
          ]
        }
      ],
      "faltan": []
    }
  },
  {
    "nombre": "Faltan datos",
    "texto": "Hola, quería saber cuánto cuesta reformar la cocina entera y poner suelo nuevo en el salón.",
    "solicitud": {
      "cliente": {
        "nombre": null,
        "ciudad": null
      },
      "calidad": null,
      "estancias": [
        {
          "nombre": "salón",
          "tipo": "salon",
          "m2": null,
          "trabajos": [
            {
              "tipo": "suelo",
              "unidades": null
            }
          ]
        }
      ],
      "faltan": [
        "¿De cuántos metros cuadrados es la cocina y el salón?",
        "¿En qué ciudad se encuentra la vivienda?",
        "¿Qué trabajos específicos se van a realizar en la cocina?",
        "¿Qué calidad de materiales prefieres?"
      ]
    }
  }
];
