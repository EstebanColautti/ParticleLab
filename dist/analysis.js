import { R } from "./model.js";

// Cantidad que el modelo mantiene constante según la variable que cambia.
const invariants = {
  V: { label: "PV", unit: "atm·L", value: (r) => r.P * r.V, theory: (r) => r.n * R * r.T, formula: "nRT" },
  T: {
    label: "P/T",
    unit: "atm/K",
    value: (r) => r.P / r.T,
    theory: (r) => (r.n * R) / r.V,
    formula: "nR/V",
  },
  n: {
    label: "P/n",
    unit: "atm/mol",
    value: (r) => r.P / r.n,
    theory: (r) => (R * r.T) / r.V,
    formula: "RT/V",
  },
};
// A presión constante (recipiente flexible) se grafica V en lugar de P.
const flexible = {
  T: {
    label: "V/T",
    unit: "L/K",
    value: (r) => r.V / r.T,
    theory: (r) => (r.n * R) / r.P,
    formula: "nR/P",
  },
  n: {
    label: "V/n",
    unit: "L/mol",
    value: (r) => r.V / r.n,
    theory: (r) => (R * r.T) / r.P,
    formula: "RT/P",
  },
};

export function invariantFor(axis, kind = null) {
  return kind === "flexible" ? flexible[axis] : invariants[axis];
}

// Verdadero si solo cambia la variable del eje; si se grafica V, también debe mantenerse P.
export function isStable(rows, axis, yKey = "P") {
  const first = rows[0],
    keys = ["T", "n"].concat(yKey === "V" ? [] : ["V"]).filter((k) => k !== axis),
    same = (a, b) => Math.abs(a - b) < 1e-9;
  return rows.every(
    (row) =>
      keys.every((k) => same(row[k], first[k])) && (yKey !== "V" || Math.abs(row.P / first.P - 1) < 1e-9),
  );
}

export function summarize(rows, inv) {
  const values = rows.map(inv.value),
    mean = values.reduce((a, b) => a + b, 0) / values.length,
    sd = Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length);
  return { mean, deviation: mean ? sd / Math.abs(mean) : 0, theory: inv.theory(rows[0]) };
}

// Valor del modelo en x, con las demás condiciones del primer registro.
export function theoryAt(row, axis, x, yKey = "P") {
  const s = { ...row, [axis]: x };
  return yKey === "V" ? (s.n * R * s.T) / row.P : (s.n * R * s.T) / s.V;
}
