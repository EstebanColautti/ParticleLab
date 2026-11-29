import { pressure, R, parseValue } from "./model.js";
import { resetPhysicalControls } from "./environment.js";
export const scenes = {
  pump: {
    title: "Una bomba de bicicleta",
    axis: "V",
    start: { T: 293.15, V: 0.5, n: 0.0208 },
    range: [0.1, 0.5],
    maxVolume: 0.6,
    shape: "pump",
    minus: "Empujar",
    plus: "Tirar",
    step: 0.05,
    explanation: "Al empujar el émbolo, el aire ocupa menos espacio y aumenta la presión.",
    limit:
      "Compresión manual a temperatura constante. Personalizar añade intercambio térmico y una válvula idealizada; no se calcula calentamiento por compresión ni caudal real.",
  },
  ball: {
    title: "Inflar un balón",
    axis: "n",
    start: { T: 293.15, V: 5, n: 0.21 },
    range: [0.15, 0.5],
    maxVolume: 7,
    shape: "ball",
    minus: "Sacar aire",
    plus: "Añadir aire",
    step: 0.03,
    explanation: "Cada pulsación añade aire. El balón mantiene su tamaño y aumenta la presión interior.",
    limit: "Balón de volumen constante; no se simulan deformación, resistencia ni presión recomendada.",
  },
  bottle: {
    title: "Una botella al sol",
    axis: "T",
    start: { T: 293.15, V: 0.75, n: 0.0312 },
    range: [253.15, 353.15],
    maxVolume: 2,
    shape: "bottle",
    minus: "Enfriar",
    plus: "Calentar",
    step: 5,
    explanation: "La botella está cerrada. Al calentar el aire sin darle más espacio, sube la presión.",
    limit:
      "Botella vacía, rígida y sin líquidos. Puedes habilitar intercambio térmico y una válvula idealizada en Personalizar.",
  },
  balloon: {
    title: "Un globo que se calienta",
    axis: "T",
    start: { T: 293.15, V: 2, n: 2 / (R * 293.15) },
    range: [253.15, 353.15],
    maxVolume: 6,
    shape: "balloon",
    minus: "Enfriar",
    plus: "Calentar",
    step: 5,
    explanation: "El globo se adapta a la presión exterior. Más calor o más aire aumentan su volumen.",
    limit:
      "Globo flexible ideal en equilibrio con la presión exterior; no se simulan elasticidad, fugas ni rotura.",
  },
};
export function setSceneValue(scene, state, value, outsideP = 1) {
  const [min, max] = scene.range;
  if (!Number.isFinite(value) || value < min - 1e-8 || value > max + 1e-8)
    throw new Error("Fuera del rango de esta situación");
  parseValue(scene.axis, value);
  const next = { ...state, [scene.axis]: value };
  if (scene.shape === "balloon") {
    if (!Number.isFinite(outsideP) || outsideP <= 0) throw new Error("Presión exterior no válida");
    next.V = (next.n * R * value) / outsideP;
    parseValue("V", next.V);
  }
  return next;
}
export function startScene(session, id) {
  const scene = scenes[id];
  if (!scene) return;
  session.controls = resetPhysicalControls(session.controls);
  session.scene = id;
  session.mode = "free";
  session.mission = null;
  session.axis = scene.axis;
  session.gas = "Air";
  session.state = { ...scene.start };
  session.reference = { ...scene.start };
  session.temperatureUnit = "C";
}
