export const R = 0.082057;
export const defaults = { T: 300, V: 10, n: 0.02 };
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
    instructions: "Con T = 300 K y n = 0.020 mol, registra los cinco volúmenes sugeridos.",
    values: [5, 10, 15, 20, 25],
    locks: { T: 300, n: 0.02 },
    interpretation:
      "Calcula PV para cada registro. ¿Por qué permanece constante? ¿Qué ocurre al reducir V a la mitad?",
  },
  temperature: {
    name: "Presión y temperatura",
    axis: "T",
    unit: "K",
    question: "¿Cómo responde la presión al calentar un gas?",
    instructions: "Con V = 10 L y n = 0.020 mol, registra las cinco temperaturas sugeridas.",
    values: [100, 200, 300, 400, 500],
    locks: { V: 10, n: 0.02 },
    interpretation: "Calcula P/T. ¿Qué ocurre al duplicar T? Explica por qué debes usar kelvin.",
  },
  amount: {
    name: "Cantidad de gas",
    axis: "n",
    unit: "mol",
    question: "¿Más gas significa mayor presión?",
    instructions: "Con T = 300 K y V = 10 L, registra las cinco cantidades sugeridas.",
    values: [0.01, 0.02, 0.03, 0.04, 0.05],
    locks: { T: 300, V: 10 },
    interpretation:
      "Calcula P/n. ¿Qué ocurre al duplicar n? Relaciona la tendencia con las partículas del recipiente.",
  },
};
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
