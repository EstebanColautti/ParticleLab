import test from "node:test";
import assert from "node:assert/strict";
import { questions, grade } from "../dist/quiz.js";
import { pressure } from "../dist/model.js";

test("La autoevaluación tiene respuestas válidas y califica sin respuestas como incorrectas", () => {
  assert.ok(questions.length >= 5);
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
  for (const q of questions) assert.ok(q.answer >= 0 && q.answer < q.options.length, q.id);
  const all = Object.fromEntries(questions.map((q) => [q.id, q.answer]));
  assert.equal(grade(all).correct, questions.length);
  assert.equal(grade({}).correct, 0);
  // La respuesta de Celsius coincide con el modelo.
  const ratio = pressure({ T: 313.15, V: 1, n: 1 }) / pressure({ T: 293.15, V: 1, n: 1 });
  assert.ok(ratio > 1.06 && ratio < 1.08);
});
