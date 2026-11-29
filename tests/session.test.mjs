import test from "node:test";
import assert from "node:assert/strict";
import {
  freshSession,
  beginExperiment,
  recordMeasurement,
  nextMissing,
  completedValues,
  loadSession,
  saveSession,
  defaultSeries,
  varyingKeys,
} from "../dist/session.js";
import { experiments } from "../dist/model.js";
test("Cada experimento avanza por cinco condiciones y actualiza sin duplicar", () => {
  for (const mode of ["boyle", "temperature", "amount"]) {
    const s = freshSession();
    beginExperiment(s, mode);
    const exp = experiments[mode];
    for (let i = 0; i < 5; i++) {
      assert.equal(nextMissing(s), i);
      s.state[exp.axis] = exp.values[i];
      recordMeasurement(s);
    }
    assert.equal(nextMissing(s), -1);
    assert.equal(completedValues(s).length, 5);
    s.state[exp.axis] = exp.values[0];
    recordMeasurement(s);
    assert.equal(s.records.length, 5);
  }
});
test("Retomar un experimento conserva datos y elige el primer paso pendiente", () => {
  const s = freshSession();
  beginExperiment(s, "boyle");
  recordMeasurement(s);
  beginExperiment(s, "temperature");
  recordMeasurement(s);
  beginExperiment(s, "boyle");
  assert.equal(s.step, 1);
  assert.equal(s.state.V, 10);
  assert.equal(s.state.T, 300);
  assert.equal(s.state.n, 0.02);
  assert.equal(s.records.length, 2);
  beginExperiment(s, "free");
  assert.equal(s.records.length, 2);
});
test("Resultados abre una serie con datos y detecta la variable que cambió", () => {
  const rows = [
    { mode: "boyle", scene: null, T: 300, V: 5, n: 0.02 },
    { mode: "free", scene: "balloon", T: 300, V: 2, n: 0.08 },
  ];
  assert.equal(defaultSeries(rows, "boyle"), "boyle");
  assert.equal(defaultSeries(rows, "scene:pump"), "scene:balloon");
  assert.equal(defaultSeries([], "scene:pump"), "scene:pump");
  const free = [300, 400, 500].map((T) => ({ T, V: 10, n: 0.02 }));
  assert.deepEqual(varyingKeys(free), ["T"]);
  assert.deepEqual(varyingKeys([...free, { T: 300, V: 5, n: 0.02 }]), ["T", "V"]);
  assert.deepEqual(varyingKeys(free.slice(0, 1)), []);
});
test("La sesión conserva condiciones y registros entre páginas y rechaza datos corruptos", () => {
  const store = new Map(),
    storage = { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) };
  const s = freshSession();
  s.state.T = 450;
  recordMeasurement(s);
  assert.ok(saveSession(storage, s));
  assert.deepEqual(loadSession(storage), s);
  assert.equal(loadSession({ getItem: () => "{broken" }).records.length, 0);
  assert.equal(
    saveSession(
      {
        setItem: () => {
          throw Error();
        },
      },
      s,
    ),
    false,
  );
});
