import test from "node:test";
import assert from "node:assert/strict";
import { invariantFor, isStable, summarize, theoryAt } from "../dist/analysis.js";
import { pressure, R } from "../dist/model.js";

const row = (s) => ({ ...s, P: pressure(s), outsideP: 1 });

test("El resumen de una serie coincide con la constante que predice el modelo", () => {
  const boyle = [5, 10, 20].map((V) => row({ T: 300, V, n: 0.4 })),
    inv = invariantFor("V"),
    { mean, deviation, theory } = summarize(boyle, inv);
  assert.ok(isStable(boyle, "V"));
  assert.ok(Math.abs(mean - 0.4 * R * 300) < 1e-12);
  assert.ok(deviation < 1e-12);
  assert.ok(Math.abs(theory - mean) < 1e-12);
  assert.equal(invariantFor("T", "flexible").label, "V/T");
  assert.equal(invariantFor("n", "flexible").label, "V/n");
  assert.ok(Math.abs(theoryAt(boyle[0], "V", 8) - pressure({ T: 300, V: 8, n: 0.4 })) < 1e-12);
  assert.ok(Math.abs(theoryAt({ T: 300, V: 2, n: 0.1, P: 1 }, "T", 330, "V") - 0.1 * R * 330) < 1e-12);
});

test("Una serie que cambia otra variable no se compara con una sola curva", () => {
  const mixed = [row({ T: 300, V: 5, n: 0.4 }), row({ T: 400, V: 10, n: 0.4 })];
  assert.equal(isStable(mixed, "V"), false);
  assert.ok(summarize(mixed, invariantFor("V")).deviation > 0.1);
});

test("Un globo que recibe aire a P y T constantes mantiene V/n", () => {
  const rows = [0.05, 0.1, 0.15].map((n) => ({ T: 293.15, V: (n * R * 293.15) / 1, n, P: 1 })),
    { deviation, theory, mean } = summarize(rows, invariantFor("n", "flexible"));
  assert.ok(isStable(rows, "n", "V"));
  assert.ok(deviation < 1e-12);
  assert.ok(Math.abs(theory - mean) < 1e-12);
  assert.ok(Math.abs(theoryAt(rows[0], "n", 0.2, "V") - 0.2 * R * 293.15) < 1e-12);
});
