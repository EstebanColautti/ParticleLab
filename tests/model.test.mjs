import test from "node:test";
import assert from "node:assert/strict";
import {
  pressure,
  defaults,
  parseValue,
  particleCount,
  speedFactor,
  experiments,
  csv,
} from "../dist/model.js";
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, `${a} ≠ ${b}`);
test("Estado inicial y proporcionalidades científicas", () => {
  const p = pressure(defaults);
  near(p, 0.0492342);
  near(pressure({ ...defaults, T: 600 }), 2 * p);
  near(pressure({ ...defaults, n: 0.04 }), 2 * p);
  near(pressure({ ...defaults, V: 20 }), p / 2);
});
test("Entradas inválidas no producen resultados", () => {
  for (const value of ["", " ", "abc", NaN, Infinity, 0, 99, 601])
    assert.throws(() => parseValue("T", value));
  assert.throws(() => pressure({ ...defaults, V: 0 }));
  assert.throws(() => parseValue("bad", 1));
  assert.equal(parseValue("n", "0.020"), 0.02);
});
test("Número de partículas y velocidad ilustrativa acotados", () => {
  assert.equal(particleCount(0.01), 60);
  assert.equal(particleCount(1), 300);
  assert.equal(particleCount(0), 60);
  assert.ok(particleCount(0.02) > 60 && particleCount(0.02) < particleCount(0.05));
  assert.ok(particleCount(0.21) < particleCount(0.42));
  near(speedFactor(600) / speedFactor(300), Math.sqrt(2));
});
test("Experimentos mantienen sus invariantes y cinco puntos", () => {
  for (const mode of ["boyle", "temperature", "amount"]) {
    const exp = experiments[mode];
    assert.equal(exp.values.length, 5);
    assert.equal(Object.keys(exp.locks).length, 2);
    let first;
    for (const value of exp.values) {
      const s = { ...defaults, ...exp.locks, [exp.axis]: value },
        p = pressure(s);
      const k = mode === "boyle" ? p * s.V : mode === "temperature" ? p / s.T : p / s.n;
      if (first === undefined) first = k;
      else near(first, k);
    }
  }
});
test("Exportación conserva precisión, columnas y caracteres españoles", () => {
  const out = csv([
    {
      ...defaults,
      mode: "temperature",
      P: pressure(defaults),
      gas: "Ne",
      rms: 609,
      helium: 0.2,
      outsideP: 0.75,
      ambientC: 10,
      valve: 0.5,
      thermalRate: 0.1,
      duration: 20,
    },
  ]);
  assert.ok(
    out.startsWith(
      "\uFEFFexperimento,T_K,V_L,n_mol,P_atm,gas,v_rms_m_s,situacion,He_fraction,P_out_atm,T_ambient_C,valve_opening,thermal_rate_s_inv,interval_s\r\n",
    ),
  );
  const cells = out.split("\r\n")[1].split(",");
  assert.equal(cells[0], "Presión y temperatura");
  near(Number(cells[4]), 0.0492342);
  assert.deepEqual(cells.slice(5), ["Ne", "609", "", "0.2", "0.75", "10", "0.5", "0.1", "20"]);
  assert.equal(out.split("\r\n").length, 2);
});
