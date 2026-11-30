# ParticleLab

Simulador web de gases ideales (PV = nRT), en español. Incluye situaciones cotidianas, retos, prácticas guiadas y exportación a CSV.

Sitio: https://estebancolautti.github.io/ParticleLab/

![Portada](docs/capturas/inicio.png)

## Uso

```sh
python -m http.server 8765 --directory dist
```

Abre http://localhost:8765. No funciona abriendo los HTML con `file://`, porque usa módulos JavaScript.

## Pruebas

```sh
npm test
```

Requiere Node.js y no tiene dependencias. El formato se revisa con `npx prettier@3 --check "dist/*.{js,css,html}" "tests/*.mjs" "muestras/*.mjs"`; el CI corre ambas cosas.

## Estructura

- `dist/`: el sitio estático y su código fuente. No hay paso de compilación.
- `tests/`: pruebas con `node:test`.
- `muestras/`: CSV de ejemplo, que se genera con `node muestras/generar-csv.mjs`.
- `VERIFICACION.md`: comprobaciones hechas y sus límites.

## Límites

La presión se calcula con la ecuación del gas ideal y la animación de partículas solo es ilustrativa. Los datos son predicciones del modelo, no mediciones físicas. Se guardan en `localStorage` del navegador; para entregarlos o moverlos de equipo, exporta e importa el CSV.

La fuente Lora (SIL OFL 1.1) va incluida en `dist/fonts/`, así que el sitio funciona sin internet.
