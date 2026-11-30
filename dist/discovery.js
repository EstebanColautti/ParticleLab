import { defaults, pressure, parseValue } from "./model.js";
export const gases = {
  Air: { name: "Aire", mass: 0.02897, color: "#c6b8e8" },
  He: { name: "Helio", mass: 0.0040026, color: "#e6c7b2" },
  Ne: { name: "Neón", mass: 0.02018, color: "#c6b8e8" },
  Ar: { name: "Argón", mass: 0.03995, color: "#aecfc6" },
  H2O: { name: "Vapor de agua", mass: 0.018015, color: "#b3cbe6" },
};
export function rmsSpeed(T, gas = "Ne") {
  parseValue("T", T);
  if (!gases[gas]) throw new Error("Gas desconocido");
  return Math.sqrt((3 * 8.314462618 * T) / gases[gas].mass);
}
export const missions = [
  {
    id: "compress",
    title: "Bajo presión",
    axis: "V",
    start: { ...defaults },
    target: pressure(defaults) * 2,
    prompt: "Duplica la presión cambiando solo el volumen.",
    hint: "En un gas ideal, P y V son inversamente proporcionales.",
    why: "Reducir el volumen de 10 a 5 L duplica la presión si T y n no cambian.",
  },
  {
    id: "cool",
    title: "Enfriar sin escapar",
    axis: "T",
    start: { ...defaults, T: 400 },
    target: pressure({ ...defaults, T: 200 }),
    prompt: "Reduce la presión a la mitad cambiando solo la temperatura.",
    hint: "Trabaja en kelvin: P es proporcional a la temperatura absoluta.",
    why: "Pasar de 400 a 200 K reduce la presión a la mitad si V y n no cambian.",
  },
  {
    id: "fill",
    title: "La dosis exacta",
    axis: "n",
    start: { ...defaults, n: 0.1 },
    target: pressure({ ...defaults, n: 0.3 }),
    prompt: "Triplica la presión cambiando solo la cantidad de gas.",
    hint: "Con T y V constantes, P crece en la misma proporción que n.",
    why: "Pasar de 0.1 a 0.3 mol triplica la presión con T y V constantes.",
  },
  {
    id: "space",
    title: "Un respiro de espacio",
    axis: "V",
    start: { ...defaults },
    target: pressure(defaults) / 2,
    prompt: "Consigue la mitad de presión dando más espacio al gas.",
    hint: "P·V se mantiene constante.",
    why: "Pasar de 10 a 20 L reduce la presión a la mitad.",
  },
  {
    id: "sun",
    title: "Calor preciso",
    axis: "T",
    start: { ...defaults, T: 300 },
    target: pressure({ ...defaults, T: 300 }) * 1.5,
    prompt: "Aumenta la presión un 50 % usando la temperatura.",
    hint: "Multiplica por 1.5 la temperatura en kelvin.",
    why: "450 K equivalen a 1.5 veces los 300 K iniciales.",
  },
  {
    id: "release",
    title: "Menos aire, más calma",
    axis: "n",
    start: { ...defaults, n: 0.8 },
    target: pressure({ ...defaults, n: 0.4 }),
    prompt: "Reduce la presión a la mitad retirando parte del gas.",
    hint: "Presión y moles son proporcionales.",
    why: "Reducir de 0.8 a 0.4 mol divide la presión entre dos.",
  },
  {
    id: "four",
    title: "Cuatro pequeñas dosis",
    axis: "n",
    start: { ...defaults, n: 0.1 },
    target: pressure({ ...defaults, n: 0.4 }),
    prompt: "Cuadruplica la presión sin tocar volumen ni temperatura.",
    hint: "Necesitas cuatro veces la cantidad inicial.",
    why: "0.4 mol producen cuatro veces la presión de 0.1 mol.",
  },
  {
    id: "balance",
    title: "El espacio justo",
    axis: "V",
    start: { ...defaults },
    target: (pressure(defaults) * 2) / 3,
    prompt: "Ajusta el volumen hasta llegar a dos tercios de la presión inicial.",
    hint: "Si P baja a 2/3, V debe multiplicarse por 3/2.",
    why: "Con 15 L, la presión es dos tercios de la que había con 10 L.",
  },
  {
    id: "return",
    title: "Vuelta a la calma",
    axis: "T",
    start: { ...defaults, T: 500 },
    target: pressure({ ...defaults, T: 300 }),
    prompt: "Desde 500 K, vuelve a la presión de un gas a 300 K.",
    hint: "La temperatura absoluta y la presión cambian en la misma proporción.",
    why: "A 300 K se recupera la presión objetivo, con n y V constantes.",
  },
];
export function missionSolved(mission, state) {
  return (
    Object.keys(defaults).every((k) => k === mission.axis || Math.abs(state[k] - mission.start[k]) < 1e-8) &&
    Math.abs(pressure(state) / mission.target - 1) <= 0.005
  );
}
export function comparison(reference, current) {
  return pressure(current) / pressure(reference);
}
