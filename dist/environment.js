import { R, limits, pressure, parseValue } from "./model.js";
import { gases, rmsSpeed } from "./discovery.js";
export const controlDefaults = {
  outsideP: 1,
  ambientC: 20,
  thermalRate: 0.08,
  valve: 0,
  duration: 5,
  pulse: 0.03,
  temperatureStep: 5,
  pistonStep: 0.05,
  helium: 0,
  playback: 1,
  trailLength: 100,
  detail: 1,
  arrows: false,
  collisions: true,
  glow: true,
  pressureUnit: "atm",
};
export const controlRanges = {
  outsideP: [0.5, 2],
  ambientC: [-20, 60],
  thermalRate: [0, 0.5],
  valve: [0, 1],
  duration: [1, 60],
  pulse: [0.005, 0.1],
  temperatureStep: [1, 20],
  pistonStep: [0.01, 0.1],
  helium: [0, 1],
  playback: [0.25, 2.5],
  trailLength: [20, 200],
  detail: [0.5, 1.5],
};
export function normalizeControls(raw = {}) {
  if (!raw || typeof raw !== "object") raw = {};
  const out = { ...controlDefaults };
  for (const [key, [min, max]] of Object.entries(controlRanges)) {
    const value = Number(raw[key]);
    if (raw[key] !== undefined && raw[key] !== null && Number.isFinite(value))
      out[key] = Math.max(min, Math.min(max, value));
  }
  for (const key of ["arrows", "collisions", "glow"]) if (typeof raw[key] === "boolean") out[key] = raw[key];
  if (["atm", "kPa", "bar"].includes(raw.pressureUnit)) out.pressureUnit = raw.pressureUnit;
  return out;
}
export function effectiveRms(T, gas = "Air", helium = 0) {
  const fraction = gas === "Air" ? Math.max(0, Math.min(1, helium)) : 0;
  return Math.sqrt((1 - fraction) * rmsSpeed(T, gas) ** 2 + fraction * rmsSpeed(T, "He") ** 2);
}
export function resetPhysicalControls(raw = {}) {
  const out = normalizeControls(raw);
  for (const key of [
    "outsideP",
    "ambientC",
    "thermalRate",
    "valve",
    "duration",
    "pulse",
    "temperatureStep",
    "pistonStep",
    "helium",
  ])
    out[key] = controlDefaults[key];
  return out;
}
export function meanMolarMass(gas = "Air", helium = 0) {
  if (!gases[gas]) throw new Error("Gas desconocido");
  return gas === "Air" ? (1 - helium) * gases.Air.mass + helium * gases.He.mass : gases[gas].mass;
}
export function pressureDisplay(P, unit = "atm") {
  const factor = { atm: 1, kPa: 101.325, bar: 1.01325 }[unit];
  if (!factor || !Number.isFinite(P)) throw new Error("Presión no válida");
  return P * factor;
}
export function balloonAtPressure(state, outsideP = 1) {
  if (!Number.isFinite(outsideP) || outsideP <= 0) throw new Error("Presión exterior no válida");
  const V = (state.n * R * state.T) / outsideP;
  parseValue("V", V);
  return { ...state, V };
}
// bounds acota además la variable de una situación, por ejemplo { T: [253.15, 393.15] }.
export function advanceEnvironment(state, controls, kind = "chamber", bounds = {}) {
  const cfg = normalizeControls(controls),
    next = { ...state },
    steps = Math.ceil(cfg.duration / 0.1),
    dt = cfg.duration / steps;
  let limited = false;
  const bounded = (key, value) => {
    const [min, max] = bounds[key]
      ? [Math.max(limits[key][0], bounds[key][0]), Math.min(limits[key][1], bounds[key][1])]
      : limits[key];
    const result = Math.max(min, Math.min(max, value));
    if (result !== value) limited = true;
    return result;
  };
  for (let i = 0; i < steps; i++) {
    next.T = bounded(
      "T",
      cfg.ambientC + 273.15 + (next.T - cfg.ambientC - 273.15) * Math.exp(-cfg.thermalRate * dt),
    );
    if (kind !== "flexible" && cfg.valve > 0) {
      const target = (cfg.outsideP * next.V) / (R * next.T);
      next.n = bounded("n", target + (next.n - target) * Math.exp(-0.18 * cfg.valve * dt));
    }
    if (kind === "flexible") next.V = bounded("V", (next.n * R * next.T) / cfg.outsideP);
  }
  for (const k of Object.keys(limits)) parseValue(k, next[k]);
  return { state: next, limited, elapsed: cfg.duration };
}
export function derivedQuantities(state, gas = "Air", helium = 0, outsideP = 1) {
  const mass = state.n * meanMolarMass(gas, helium);
  return {
    massG: mass * 1000,
    density: mass / (state.V / 1000),
    gaugeKPa: (pressure(state) - outsideP) * 101.325,
    translationalEnergy: 1.5 * state.n * 8.314462618 * state.T,
    rms: effectiveRms(state.T, gas, helium),
  };
}
export const weatherPresets = [
  {
    name: "Frío de montaña",
    icon: "❄",
    controls: { ambientC: 0, outsideP: 0.75, thermalRate: 0.12, valve: 0, duration: 20 },
  },
  {
    name: "Tarde al sol",
    icon: "☼",
    controls: { ambientC: 45, outsideP: 1, thermalRate: 0.18, valve: 0, duration: 20 },
  },
  {
    name: "Válvula abierta",
    icon: "≈",
    controls: { ambientC: 20, outsideP: 1, thermalRate: 0, valve: 0.85, duration: 12 },
  },
];
