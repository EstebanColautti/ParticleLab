import test from "node:test";
import assert from "node:assert/strict";
import { scenes, startScene, setSceneValue } from "../dist/scenes.js";
import { pressure } from "../dist/model.js";
import { freshSession, recordMeasurement } from "../dist/session.js";
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
test("Bomba y balón responden a compresión e inyección con constantes correctas", () => {
  const p = scenes.pump;
  const smaller = setSceneValue(p, p.start, 0.25);
  near(pressure(smaller), 2 * pressure(p.start));
  near(smaller.T, p.start.T);
  near(smaller.n, p.start.n);
  const b = scenes.ball;
  near(pressure(setSceneValue(b, b.start, 0.42)), 2 * pressure(b.start));
  assert.throws(() => setSceneValue(p, p.start, 0.01));
});
test("Botella cerrada aumenta presión y globo aumenta volumen al calentarse", () => {
  const b = scenes.bottle;
  const warm = setSceneValue(b, b.start, 313.15);
  near(warm.V, b.start.V);
  near(pressure(warm) / pressure(b.start), 313.15 / 293.15);
  const g = scenes.balloon;
  const hot = setSceneValue(g, g.start, 333.15);
  near(pressure(hot), pressure(g.start));
  near(hot.V / g.start.V, 333.15 / 293.15);
  near(hot.n, g.start.n);
});
test("Las situaciones empiezan cerca de una atmósfera y se guardan con identidad propia", () => {
  const s = freshSession();
  for (const [id, scene] of Object.entries(scenes)) {
    startScene(s, id);
    assert.equal(s.gas, "Air");
    assert.equal(s.axis, scene.axis);
    assert.equal(s.mission, null);
    assert.equal(s.temperatureUnit, "C");
    assert.ok(pressure(s.state) > 0.95 && pressure(s.state) < 1.05);
    const row = recordMeasurement(s);
    assert.equal(row.scene, id);
    assert.equal(row.gas, "Air");
  }
  assert.equal(s.records.length, 4);
});
