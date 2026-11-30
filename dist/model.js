export const R = 0.082057;
// 25 °C, 10 L y 0.4 mol dan una presión cercana a 1 atm.
export const defaults = { T: 298.15, V: 10, n: 0.4 };
export const limits = { T: [100, 600], V: [0.1, 30], n: [0.01, 1] };
export function parseValue(key, raw) {
  if (!(key in limits) || String(raw).trim() === "") throw new Error("Introduce un número válido.");
  const value = Number(raw),
    [min, max] = limits[key];
  if (!Number.isFinite(value) || value < min || value > max)
    throw new Error(`Usa un valor entre ${min} y ${max}.`);
  return value;
}
export function pressure(s) {
  for (const key of Object.keys(limits)) parseValue(key, s[key]);
  return (s.n * R * s.T) / s.V;
}
export const particleCount = (n) =>
  Math.max(60, Math.min(300, Math.round(60 + (240 * Math.log(Math.max(n, 0.01) / 0.01)) / Math.log(100))));
export const speedFactor = (T) => Math.sqrt(T / 300);
export const experiments = {
  free: {
    name: "Exploración libre",
    axis: "V",
    unit: "L",
    question: "¿Qué sucede si cambias una variable?",
    instructions: "Explora los controles. Para comparar puntos, mantén constantes las otras variables.",
    values: [],
    locks: {},
    interpretation: "¿Qué variables cambiaste? ¿Puedes atribuir el cambio de presión a una sola de ellas?",
  },
  boyle: {
    name: "Ley de Boyle",
    axis: "V",
    unit: "L",
    question: "¿Qué pasa con la presión al reducir el volumen?",
    instructions: "Con T = 298.15 K (25 °C) y n = 0.40 mol, registra los cinco volúmenes sugeridos.",
    values: [5, 10, 15, 20, 25],
    locks: { T: 298.15, n: 0.4 },
    interpretation:
      "Calcula PV para cada registro. ¿Por qué permanece constante? ¿Qué ocurre al reducir V a la mitad?",
  },
  temperature: {
    name: "Presión y temperatura",
    axis: "T",
    unit: "K",
    question: "¿Cómo responde la presión al calentar un gas?",
    instructions: "Con V = 10 L y n = 0.40 mol, registra las cinco temperaturas sugeridas.",
    values: [100, 200, 300, 400, 500],
    locks: { V: 10, n: 0.4 },
    interpretation: "Calcula P/T. ¿Qué ocurre al duplicar T? Explica por qué debes usar kelvin.",
  },
  amount: {
    name: "Cantidad de gas",
    axis: "n",
    unit: "mol",
    question: "¿Más gas significa mayor presión?",
    instructions: "Con T = 298.15 K (25 °C) y V = 10 L, registra las cinco cantidades sugeridas.",
    values: [0.1, 0.2, 0.3, 0.4, 0.5],
    locks: { T: 298.15, V: 10 },
    interpretation:
      "Calcula P/n. ¿Qué ocurre al duplicar n? Relaciona la tendencia con las partículas del recipiente.",
  },
  charles: {
    name: "Ley de Charles",
    axis: "T",
    unit: "K",
    question: "¿Cómo cambia el volumen al calentar un gas a presión constante?",
    instructions:
      "Con P = 1 atm y n = 0.40 mol, registra las cinco temperaturas sugeridas. El volumen se ajusta solo.",
    values: [200, 250, 300, 350, 400],
    locks: { n: 0.4 },
    constantP: 1,
    interpretation:
      "Calcula V/T. ¿Qué ocurre con el volumen al duplicar T? ¿Por qué la recta apunta al cero absoluto?",
  },
};
// Estado de un paso guiado; en Charles el volumen sale de V = nRT/P.
export function experimentState(mode, value) {
  const exp = experiments[mode],
    state = { ...defaults, ...exp.locks, [exp.axis]: value };
  if (exp.constantP) state.V = (state.n * R * state.T) / exp.constantP;
  return state;
}
export function csv(rows) {
  return (
    "\uFEFFexperimento,T_K,V_L,n_mol,P_atm,gas,v_rms_m_s,situacion,He_fraction,P_out_atm,T_ambient_C,valve_opening,thermal_rate_s_inv,interval_s\r\n" +
    rows
      .map((r) =>
        [
          experiments[r.mode].name,
          r.T,
          r.V,
          r.n,
          r.P,
          r.gas || "ideal",
          r.rms ?? "",
          r.scene || "",
          r.helium ?? 0,
          r.outsideP ?? 1,
          r.ambientC ?? "",
          r.valve ?? 0,
          r.thermalRate ?? "",
          r.duration ?? "",
        ].join(","),
      )
      .join("\r\n")
  );
}

const csvFields = [
  "T",
  "V",
  "n",
  "P",
  "gas",
  "rms",
  "scene",
  "helium",
  "outsideP",
  "ambientC",
  "valve",
  "thermalRate",
  "duration",
];
// Lee un CSV exportado por csv(); lanza un error si alguna fila no es válida.
// known.scenes y known.gases (identificadores válidos) se pasan desde fuera para evitar importaciones circulares.
export function parseCsv(text, known = {}) {
  const lines = text
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .filter((line) => line.trim()),
    modes = Object.fromEntries(Object.entries(experiments).map(([id, exp]) => [exp.name, id]));
  if (!lines.length || !lines[0].startsWith("experimento,T_K,V_L,n_mol,P_atm"))
    throw new Error("No es un CSV de ParticleLab.");
  return lines.slice(1).map((line, i) => {
    const cells = line.split(","),
      mode = modes[cells[0]];
    if (!mode || cells.length !== 14) throw new Error(`Fila ${i + 2} no válida.`);
    const row = { mode };
    csvFields.forEach((key, j) => {
      const raw = cells[j + 1];
      row[key] = ["gas", "scene"].includes(key) ? raw || null : raw === "" ? null : Number(raw);
      if (typeof row[key] === "number" && !Number.isFinite(row[key]))
        throw new Error(`Fila ${i + 2}: valor no numérico en ${key}.`);
    });
    if (row.scene && known.scenes && !known.scenes.includes(row.scene))
      throw new Error(`Fila ${i + 2}: situación desconocida.`);
    if (row.gas && row.gas !== "ideal" && known.gases && !known.gases.includes(row.gas))
      throw new Error(`Fila ${i + 2}: gas desconocido.`);
    for (const key of ["T", "V", "n"]) parseValue(key, row[key]);
    row.P = pressure(row);
    row.gas = row.gas === "ideal" ? null : row.gas;
    return row;
  });
}
