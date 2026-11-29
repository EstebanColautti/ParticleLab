import { defaults, experiments, pressure, parseValue } from "./model.js";
import { gases, rmsSpeed } from "./discovery.js";
import { controlDefaults, normalizeControls, resetPhysicalControls, effectiveRms } from "./environment.js";
export const storageKey = "particlelab-session-v2";
export function freshSession() {
  return {
    state: { ...defaults },
    mode: "free",
    axis: "T",
    step: 0,
    records: [],
    paused: false,
    reduced: false,
    gas: "Ne",
    trace: false,
    reference: null,
    mission: null,
    solved: [],
    scene: null,
    temperatureUnit: "C",
    controls: { ...controlDefaults },
  };
}
export function completedValues(session, mode = session.mode) {
  const exp = experiments[mode];
  return exp.values.filter((value) =>
    session.records.some((r) => r.mode === mode && Math.abs(r[exp.axis] - value) < 1e-8),
  );
}
export function nextMissing(session) {
  const exp = experiments[session.mode],
    done = completedValues(session);
  return exp.values.findIndex((value) => !done.includes(value));
}
export function beginExperiment(session, mode) {
  if (!experiments[mode]) return;
  session.controls = resetPhysicalControls(session.controls);
  session.scene = null;
  session.reference = null;
  session.mission = null;
  session.mode = mode;
  session.state = { ...defaults, ...experiments[mode].locks };
  session.step = mode === "free" ? 0 : Math.max(0, nextMissing(session));
  if (mode !== "free") session.state[experiments[mode].axis] = experiments[mode].values[session.step];
}
export function recordMeasurement(session) {
  const cfg = normalizeControls(session.controls),
    row = {
      ...session.state,
      mode: session.mode,
      P: pressure(session.state),
      gas: session.gas || "Ne",
      rms: effectiveRms(session.state.T, session.gas || "Ne", cfg.helium),
      scene: session.scene || null,
      helium: session.gas === "Air" ? cfg.helium : 0,
      outsideP: cfg.outsideP,
      ambientC: cfg.ambientC,
      valve: cfg.valve,
      thermalRate: cfg.thermalRate,
      duration: cfg.duration,
    };
  const exp = experiments[session.mode];
  if (session.mode !== "free") {
    const index = session.records.findIndex(
      (r) => r.mode === session.mode && Math.abs(r[exp.axis] - row[exp.axis]) < 1e-8,
    );
    if (index >= 0) session.records[index] = row;
    else session.records.push(row);
  } else session.records.push(row);
  return row;
}
export const seriesKey = (row) => (row.scene ? "scene:" + row.scene : row.mode);
// Resultados abre la serie preferida solo si tiene datos; si no, la del último registro.
export function defaultSeries(records, preferred) {
  if (records.some((row) => seriesKey(row) === preferred)) return preferred;
  return records.length ? seriesKey(records.at(-1)) : preferred;
}
export function varyingKeys(rows) {
  return ["T", "V", "n"].filter((k) => rows.some((row) => Math.abs(row[k] - rows[0][k]) > 1e-9));
}
export function loadSession(storage) {
  try {
    const saved = JSON.parse(storage.getItem(storageKey));
    if (!saved) return freshSession();
    if (!experiments[saved.mode]) throw Error();
    for (const key of ["T", "V", "n"]) parseValue(key, saved.state[key]);
    if (!["T", "V", "n"].includes(saved.axis) || !Array.isArray(saved.records)) throw Error();
    for (const row of saved.records) {
      if (!experiments[row.mode]) throw Error();
      pressure(row);
    }
    return { ...freshSession(), ...saved, controls: normalizeControls(saved.controls) };
  } catch {
    return freshSession();
  }
}
export function saveSession(storage, session) {
  try {
    storage.setItem(storageKey, JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}
