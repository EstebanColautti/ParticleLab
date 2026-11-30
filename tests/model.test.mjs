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
  parseCsv,
  experimentState,
} from "../dist/model.js";
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, `${a} ≠ ${b}`);
test("Estado inicial y proporcionalidades científicas", () => {
  const p = pressure(defaults);
  near(p, (0.4 * 0.082057 * 298.15) / 10);
  assert.ok(p > 0.95 && p < 1.05);
  near(pressure({ ...defaults, T: 596.3 }), 2 * p);
  near(pressure({ ...defaults, n: 0.8 }), 2 * p);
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
  for (const mode of ["boyle", "temperature", "amount", "charles"]) {
    const exp = experiments[mode];
    assert.equal(exp.values.length, 5);
    assert.equal(Object.keys(exp.locks).length + (exp.constantP ? 1 : 0), 2);
    let first;
    for (const value of exp.values) {
      const s = experimentState(mode, value),
        p = pressure(s);
      if (mode === "charles") near(p, 1);
      const k =
        mode === "boyle"
          ? p * s.V
          : mode === "temperature"
            ? p / s.T
            : mode === "amount"
              ? p / s.n
              : s.V / s.T;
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
  near(Number(cells[4]), pressure(defaults));
  assert.deepEqual(cells.slice(5), ["Ne", "609", "", "0.2", "0.75", "10", "0.5", "0.1", "20"]);
  assert.equal(out.split("\r\n").length, 2);
});
test("Un CSV exportado se vuelve a importar sin perder datos", () => {
  const rows = ["boyle", "charles"].map((mode) => {
    const s = experimentState(mode, experiments[mode].values[1]);
    return { ...s, mode, P: pressure(s), gas: "Ar", rms: 431.2, scene: null, helium: 0, outsideP: 1 };
  });
  const back = parseCsv(csv(rows));
  assert.equal(back.length, 2);
  for (const [i, row] of back.entries()) {
    assert.equal(row.mode, rows[i].mode);
    assert.equal(row.gas, "Ar");
    for (const k of ["T", "V", "n", "P"]) near(row[k], rows[i][k]);
  }
  assert.throws(() => parseCsv("hola,mundo\r\n1,2"));
  assert.throws(() => parseCsv(csv(rows).replace("Ley de Boyle", "Otra")));
  const known = { scenes: ["pump"], gases: ["Ar"] };
  assert.equal(parseCsv(csv(rows), known).length, 2);
  assert.throws(() => parseCsv(csv([{ ...rows[0], scene: "cohete" }]), known), /situación desconocida/);
  assert.throws(() => parseCsv(csv([{ ...rows[0], gas: "Xe" }]), known), /gas desconocido/);
  assert.throws(() => parseCsv(csv([{ ...rows[0], helium: "abc" }])), /no numérico/);
});
