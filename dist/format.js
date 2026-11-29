// Cifras significativas solo para pantalla; tablas y CSV conservan la precisión completa.
export const sig = (value, digits = 4) => value.toPrecision(digits);

// Marcas de eje en pasos de 1, 2 o 5 × 10ᵏ dentro de [min, max].
export function niceTicks(min, max, count = 5) {
  const power = 10 ** Math.floor(Math.log10((max - min) / (count - 1))),
    build = (step) => {
      const ticks = [];
      for (let v = Math.ceil(min / step - 1e-9) * step; v <= max + step * 1e-9; v += step)
        ticks.push(Number(v.toPrecision(12)));
      return ticks;
    };
  return [1, 2, 5, 10]
    .map((f) => build(f * power))
    .reduce((best, t) => (Math.abs(t.length - count) < Math.abs(best.length - count) ? t : best));
}

// Marcas del eje Y desde 0, con la última marca igual o mayor que el valor máximo.
export function yTicks(value, count = 5) {
  const ticks = niceTicks(0, value, count);
  if (ticks.at(-1) < value) ticks.push(Number((2 * ticks.at(-1) - ticks.at(-2)).toPrecision(12)));
  return ticks;
}
