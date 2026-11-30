// Autoevaluación de Aprende: preguntas y calificación, sin DOM.
export const questions = [
  {
    id: "half-volume",
    prompt: "Con T y n constantes, reduces el volumen a la mitad. ¿Qué pasa con la presión?",
    options: ["Se reduce a la mitad", "Se duplica", "No cambia", "Se cuadruplica"],
    answer: 1,
    why: "PV se mantiene constante: si V se divide entre 2, P se multiplica por 2 (ley de Boyle).",
  },
  {
    id: "celsius",
    prompt: "Un gas en un recipiente rígido pasa de 20 °C a 40 °C. ¿Se duplica su presión?",
    options: ["Sí, se duplica", "No, aumenta cerca de 7 %", "No, disminuye", "No cambia"],
    answer: 1,
    why: "La proporción usa kelvin: 313.15 K / 293.15 K ≈ 1.07. Duplicar los grados Celsius no duplica T.",
  },
  {
    id: "same-pressure",
    prompt: "A iguales T, V y n, ¿qué gas ideal ejerce más presión: helio o argón?",
    options: ["Helio, porque sus partículas son más rápidas", "Argón, porque es más pesado", "La misma"],
    answer: 2,
    why: "PV = nRT no depende de la masa molar. El helio es más rápido, pero cada partícula es más ligera.",
  },
  {
    id: "charles",
    prompt: "A presión constante, la temperatura pasa de 200 K a 400 K. ¿Qué pasa con el volumen?",
    options: ["Se duplica", "Se reduce a la mitad", "No cambia", "Aumenta 200 L"],
    answer: 0,
    why: "Con n y P constantes, V/T es constante (ley de Charles): duplicar T en kelvin duplica V.",
  },
  {
    id: "linear",
    prompt: "¿Por qué la gráfica P vs. 1/V de la práctica de Boyle es una recta que pasa por el origen?",
    options: [
      "Porque P = nRT · (1/V): P es proporcional a 1/V",
      "Porque la presión crece con el volumen",
      "Porque la temperatura cambia en cada punto",
    ],
    answer: 0,
    why: "Con n y T fijas, nRT es una constante y P = constante × (1/V), una recta con pendiente nRT.",
  },
  {
    id: "source",
    prompt: "En ParticleLab, ¿de dónde sale la presión que ves en pantalla?",
    options: [
      "De contar los choques de los puntos con las paredes",
      "De la ecuación PV = nRT",
      "De un sensor de presión",
    ],
    answer: 1,
    why: "La animación es ilustrativa. La presión se calcula con el modelo, no con los impactos de los puntos.",
  },
];

// answers: { [id]: índice elegido }. Las preguntas sin responder cuentan como incorrectas.
export function grade(answers) {
  const results = questions.map((q) => ({ id: q.id, correct: answers[q.id] === q.answer }));
  return { correct: results.filter((r) => r.correct).length, total: questions.length, results };
}
