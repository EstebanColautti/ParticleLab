import test from "node:test";
import assert from "node:assert/strict";
import { defaults, pressure } from "../dist/model.js";
import { rmsSpeed, gases, missions, missionSolved, comparison } from "../dist/discovery.js";
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9);
test("Las velocidades dependen de temperatura y masa, sin cambiar la presión ideal", () => {
  assert.ok(rmsSpeed(300, "He") > rmsSpeed(300, "Ne"));
  assert.ok(rmsSpeed(300, "Ne") > rmsSpeed(300, "Ar"));
  near(rmsSpeed(600) / rmsSpeed(300), Math.sqrt(2));
  near(rmsSpeed(300, "He") / rmsSpeed(300, "Ar"), Math.sqrt(gases.Ar.mass / gases.He.mass));
  assert.ok(Math.abs(rmsSpeed(300, "Ne") - 609) < 1);
  // O₂ es algo más pesado que el aire: a 300 K, unos 484 m/s.
  assert.ok(Math.abs(rmsSpeed(300, "O2") - 484) < 1);
  assert.ok(rmsSpeed(300, "O2") < rmsSpeed(300, "Air"));
  assert.throws(() => rmsSpeed(300, "invalid"));
  for (const gas of Object.keys(gases)) near(pressure({ ...defaults, gas }), pressure(defaults));
});
test("Los nueve retos tienen solución, rechazan otros valores y exigen constantes", () => {
  const solutions = {
    compress: 5,
    cool: 200,
    fill: 0.3,
    space: 20,
    sun: 450,
    release: 0.4,
    four: 0.4,
    balance: 15,
    return: 300,
  };
  assert.equal(missions.length, 9);
  for (const mission of missions) {
    assert.equal(missionSolved(mission, mission.start), false);
    const solution = { ...mission.start, [mission.axis]: solutions[mission.id] };
    assert.ok(missionSolved(mission, solution));
    const other = Object.keys(defaults).find((k) => k !== mission.axis);
    assert.equal(missionSolved(mission, { ...solution, [other]: solution[other] * 1.01 }), false);
  }
});
test("La comparación mide la proporción de presión, sin modificar la referencia", () => {
  const ref = { ...defaults };
  near(comparison(ref, { ...defaults, T: 2 * defaults.T }), 2);
  near(comparison(ref, { ...defaults, V: 20 }), 0.5);
  assert.deepEqual(ref, defaults);
});
