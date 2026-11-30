import test from "node:test";
import assert from "node:assert/strict";
import { scenes, startScene, setSceneValue } from "../dist/scenes.js";
import { pressure, R } from "../dist/model.js";
import { advanceEnvironment, controlDefaults, controlRanges } from "../dist/environment.js";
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
  assert.equal(s.records.length, Object.keys(scenes).length);
});
test("Olla y llanta conservan el volumen; el globo soplado crece en proporción a n", () => {
  const pot = scenes.pot,
    hot = setSceneValue(pot, pot.start, 393.15);
  near(hot.V, pot.start.V);
  near(pressure(hot) / pressure(pot.start), 393.15 / 293.15);
  const tire = scenes.tire,
    cold = setSceneValue(tire, tire.start, 253.15);
  near(cold.V, tire.start.V);
  assert.ok(pressure(cold) < pressure(tire.start));
  const g = scenes.inflate,
    full = setSceneValue(g, g.start, 2 * g.start.n);
  near(pressure(full), pressure(g.start));
  near(full.V, 2 * g.start.V);
  near(full.T, g.start.T);
  for (const scene of Object.values(scenes)) {
    assert.ok(["piston", "rigid", "flexible"].includes(scene.kind));
    assert.ok(scene.start[scene.axis] >= scene.range[0] && scene.start[scene.axis] <= scene.range[1]);
  }
});
test("Personalizar no saca la variable de una situación de su intervalo", () => {
  const [coldC, hotC] = controlRanges.ambientC;
  for (const scene of Object.values(scenes).filter((s) => s.axis === "T")) {
    assert.ok(scene.range[0] <= coldC + 273.15 + 1e-9 && scene.range[1] >= hotC + 273.15 - 1e-9, scene.title);
  }
  // Válvula abierta con poca presión exterior: el balón se detiene en su mínimo de n.
  const ball = scenes.ball,
    { state, limited } = advanceEnvironment(
      ball.start,
      { ...controlDefaults, outsideP: 0.5, valve: 1, duration: 60 },
      ball.kind,
      { n: ball.range },
    );
  assert.equal(state.n, ball.range[0]);
  assert.ok(limited);
});
test("El globo soplado cabe en su escala de dibujo en el peor caso", () => {
  const g = scenes.inflate,
    worst = (g.range[1] * R * (controlRanges.ambientC[1] + 273.15)) / controlRanges.outsideP[0];
  assert.ok(worst <= g.maxVolume, `${worst} > ${g.maxVolume}`);
});
