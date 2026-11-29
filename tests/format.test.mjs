import test from "node:test";
import assert from "node:assert/strict";
import { sig, niceTicks, yTicks } from "../dist/format.js";

test("Los valores en pantalla usan cuatro cifras significativas y los ejes marcas redondas", () => {
  assert.equal(sig(1.000694), "1.001");
  assert.equal(sig(0.0492342), "0.04923");
  assert.equal(sig(101.39), "101.4");
  assert.deepEqual(niceTicks(0.1, 30), [5, 10, 15, 20, 25, 30]);
  assert.deepEqual(niceTicks(-173.15, 326.85), [-100, 0, 100, 200, 300]);
  assert.deepEqual(niceTicks(0.01, 1), [0.2, 0.4, 0.6, 0.8, 1]);
  assert.deepEqual(yTicks(0.113), [0, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12]);
  for (const v of [0.0984684 * 1.15, 1.2, 2.3, 0.0303]) {
    const t = yTicks(v);
    assert.equal(t[0], 0);
    assert.ok(t.at(-1) >= v && t.at(-1) <= v * 1.6, `${t.at(-1)} para ${v}`);
  }
});
