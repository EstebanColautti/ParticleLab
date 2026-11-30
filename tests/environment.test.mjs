import test from "node:test";
import assert from "node:assert/strict";
import { pressure, defaults } from "../dist/model.js";
import {
  controlDefaults,
  normalizeControls,
  advanceEnvironment,
  effectiveRms,
  meanMolarMass,
  derivedQuantities,
  pressureDisplay,
  balloonAtPressure,
} from "../dist/environment.js";
import { rmsSpeed, gases } from "../dist/discovery.js";
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);
test("Intercambio térmico coincide con la solución exponencial y no rebasa el ambiente", () => {
  const s = { ...defaults, T: 350 },
    cfg = { ...controlDefaults, ambientC: 10, thermalRate: 0.1, duration: 12 };
  const out = advanceEnvironment(s, cfg).state;
  near(out.T, 283.15 + (350 - 283.15) * Math.exp(-1.2));
  assert.ok(out.T < 350 && out.T > 283.15);
  near(out.n, s.n);
  near(out.V, s.V);
  near(advanceEnvironment(s, { ...cfg, thermalRate: 0 }).state.T, 350);
});
test("La válvula aproxima presión exterior con entradas y salidas, y cerrada conserva n", () => {
  const s = { T: 293.15, V: 5, n: 0.4 },
    cfg = { ...controlDefaults, thermalRate: 0, valve: 1, duration: 30 };
  const p0 = pressure(s),
    out = advanceEnvironment(s, cfg).state;
  assert.ok(pressure(out) < p0 && pressure(out) > 1);
  const low = { ...s, n: 0.1 },
    incoming = advanceEnvironment(low, cfg).state;
  assert.ok(incoming.n > low.n && pressure(incoming) < 1);
  near(advanceEnvironment(s, { ...cfg, valve: 0 }).state.n, s.n);
});
test("El globo responde a presión exterior y mantiene el equilibrio al calentarse", () => {
  const s = { T: 293.15, V: 2, n: 2 / (0.082057 * 293.15) };
  near(balloonAtPressure(s, 0.5).V, 4);
  const out = advanceEnvironment(
    s,
    { ...controlDefaults, outsideP: 0.75, ambientC: 45, duration: 20 },
    "flexible",
  ).state;
  near(pressure(out), 0.75);
  near(out.n, s.n);
  assert.ok(out.V > 2);
  assert.throws(() => balloonAtPressure(s, 0));
});
test("Mezclas usan media cuadrática de velocidades y masa molar ponderada", () => {
  near(effectiveRms(300, "Air", 0), rmsSpeed(300, "Air"));
  near(effectiveRms(300, "Air", 1), rmsSpeed(300, "He"));
  near(effectiveRms(300, "Air", 0.5) ** 2, (rmsSpeed(300, "Air") ** 2 + rmsSpeed(300, "He") ** 2) / 2, 1e-6);
  near(meanMolarMass("Air", 0.5), (gases.Air.mass + gases.He.mass) / 2);
  const d = derivedQuantities(defaults, "Air", 0.5, 1);
  near(d.massG, defaults.n * meanMolarMass("Air", 0.5) * 1000);
  near(d.density, d.massG / defaults.V);
  near(d.gaugeKPa, (pressure(defaults) - 1) * 101.325);
  near(pressureDisplay(1, "kPa"), 101.325);
  near(pressureDisplay(1, "bar"), 1.01325);
});
test("Preferencias visuales no alteran el estado físico y controles corruptos se normalizan", () => {
  const a = advanceEnvironment(defaults, controlDefaults),
    b = advanceEnvironment(defaults, {
      ...controlDefaults,
      playback: 2.5,
      detail: 1.5,
      arrows: true,
      glow: false,
    });
  assert.deepEqual(a.state, b.state);
  assert.deepEqual(normalizeControls(null), controlDefaults);
  const cfg = normalizeControls({ outsideP: -10, ambientC: Infinity, duration: 100, helium: 5 });
  assert.equal(cfg.outsideP, 0.5);
  assert.equal(cfg.ambientC, 20);
  assert.equal(cfg.duration, 60);
  assert.equal(cfg.helium, 1);
});
