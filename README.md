# ParticleLab

Simulador didáctico de gases ideales en español, hecho para Tópicos Selectos de Química y Ciencias Computacionales (CETYS). Sirve para explorar la presión de un gas ideal con **PV = nRT** a través de cuatro situaciones cotidianas, nueve retos y tres prácticas guiadas.

![Portada de ParticleLab](docs/capturas/inicio.png)

## Qué incluye

- **Situaciones:** una bomba de bicicleta, inflar un balón, una botella al sol y un globo que se calienta. Cada una mantiene constantes las variables que corresponden y explica sus supuestos.
- **Exploración libre y retos:** se cambia una variable a la vez. Hay nueve objetivos de presión.
- **Prácticas para clase:** Boyle, presión–temperatura y cantidad de gas, con cinco condiciones cada una.
- **Resultados:** gráficas y tablas por serie. Se exportan a CSV.
- **Personalizar:** entorno (presión exterior, intercambio térmico, válvula), objeto (mezcla aire–helio, capacidad) y vista.
- **Aprende:** ecuaciones, límites del modelo y fuentes.

La presión siempre se calcula con la ecuación. Las partículas animadas son ilustrativas y no se usan para medirla.

## Ejecutar localmente

Requiere Python 3 y un navegador moderno. Desde la raíz del repositorio:

```sh
python -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Abre http://127.0.0.1:8765/. La aplicación usa módulos JavaScript, así que no funciona si abres los HTML directamente con `file://`.

## Pruebas

Requiere Node.js. No hay dependencias de npm.

```sh
npm test
```

Para una sola prueba: `node --test --test-name-pattern="Entradas inválidas" tests/model.test.mjs`.

El CSV de ejemplo con las 15 predicciones de las prácticas se regenera con `node muestras/generar-csv.mjs`.

## Organización

| Ruta | Contenido |
| --- | --- |
| `dist/` | Sitio estático listo para servir. Es también el código fuente: no hay paso de compilación. |
| `dist/model.js` | Ecuación, límites, validación, prácticas y exportación CSV. |
| `dist/discovery.js`, `scenes.js`, `environment.js` | Gases y retos, situaciones cotidianas, entorno y mezclas. |
| `dist/session.js` | Estado de la sesión en `sessionStorage`. |
| `dist/particles.js` | Animación ilustrativa en Canvas. |
| `dist/app.js`, `tuning.js`, `themed-select.js` | Interfaz, panel Personalizar y menús accesibles. |
| `dist/guia.md`, `dist/apoyo-academico.md` | Guía de uso y documento de apoyo académico. |
| `tests/` | Pruebas con `node:test`. |
| `muestras/` | CSV de ejemplo y el script que lo genera. |
| `docs/capturas/` | Capturas de la aplicación. |
| `VERIFICACION.md` | Comprobaciones realizadas y sus límites. |

## Fuentes principales

- OpenStax, *Chemistry 2e*, §9.2: ley del gas ideal.
- OpenStax, *Chemistry*, §9.5: teoría cinético-molecular.
- OpenStax, *University Physics Volume 2*, §2.2: velocidad cuadrática media.
