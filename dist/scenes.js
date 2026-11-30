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
    kind: "piston",
    scale: "ARRASTRA EL ÉMBOLO",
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
    kind: "rigid",
    scale: "VOLUMEN CONSTANTE",
    capacityMax: 10,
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
    kind: "rigid",
    scale: "BOTELLA CERRADA",
    capacityMax: 2,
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
    kind: "flexible",
    scale: "PRESIÓN CONSTANTE",
    minus: "Enfriar",
    plus: "Calentar",
    step: 5,
    explanation: "El globo se adapta a la presión exterior. Más calor o más aire aumentan su volumen.",
    limit:
      "Globo flexible ideal en equilibrio con la presión exterior; no se simulan elasticidad, fugas ni rotura.",
  },
  pot: {
    title: "Una olla a presión",
    axis: "T",
    start: { T: 293.15, V: 4, n: 4 / (R * 293.15) },
    range: [253.15, 393.15],
    maxVolume: 8,
    shape: "pot",
    kind: "rigid",
    scale: "OLLA SELLADA",
    capacityMax: 8,
    minus: "Enfriar",
    plus: "Calentar",
    step: 5,
    explanation: "La tapa sella la olla. Al calentar, el aire no puede expandirse y la presión sube.",
    limit:
      "Solo aire seco, sin agua: en una olla real la presión sube sobre todo por el vapor. No se modela la válvula de seguridad; la de Personalizar es idealizada.",
  },
  tire: {
    title: "Una llanta en un día frío",
    axis: "T",
    start: { T: 293.15, V: 20, n: 20 / (R * 293.15) },
    range: [233.15, 333.15],
    maxVolume: 30,
    shape: "tire",
    kind: "rigid",
    scale: "VOLUMEN CONSTANTE",
    capacityMax: 25,
    minus: "Enfriar",
    plus: "Calentar",
    step: 5,
    explanation:
      "La llanta casi no cambia de tamaño. Con el frío, las partículas chocan con menos fuerza y la presión baja.",
    limit:
      "Llanta rígida que parte de 1 atm absoluta; una real parte de unas 3 atm y cede un poco. No sirve como guía de inflado.",
  },
  inflate: {
    title: "Soplar un globo",
    axis: "n",
    start: { T: 293.15, V: 2, n: 2 / (R * 293.15) },
    range: [0.04, 0.2],
    // Con n = 0.2 mol, 60 °C y 0.5 atm afuera, V llega a 10.9 L.
    maxVolume: 11,
    shape: "balloon",
    kind: "flexible",
    scale: "PRESIÓN CONSTANTE",
    minus: "Soltar aire",
    plus: "Soplar",
    step: 0.01,
    explanation:
      "El globo se adapta a la presión exterior. Cada soplido añade aire y el volumen crece en la misma proporción.",
    limit:
      "Globo flexible ideal a temperatura constante; el aire del soplido entra a la misma temperatura. No se simulan elasticidad ni rotura.",
  },
};
export function setSceneValue(scene, state, value, outsideP = 1) {
  const [min, max] = scene.range;
  if (!Number.isFinite(value) || value < min - 1e-8 || value > max + 1e-8)
    throw new Error("Fuera del rango de esta situación");
  parseValue(scene.axis, value);
  const next = { ...state, [scene.axis]: value };
  if (scene.kind === "flexible") {
    if (!Number.isFinite(outsideP) || outsideP <= 0) throw new Error("Presión exterior no válida");
    next.V = (next.n * R * next.T) / outsideP;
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
