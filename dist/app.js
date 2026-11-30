import {
  defaults,
  limits,
  pressure,
  particleCount,
  experiments,
  experimentState,
  csv,
  parseCsv,
} from "./model.js";
import { ParticleField } from "./particles.js";
import {
  loadSession,
  saveSession,
  beginExperiment,
  recordMeasurement,
  completedValues,
  nextMissing,
  seriesKey,
  defaultSeries,
  varyingKeys,
  importRecords,
  storageKey,
} from "./session.js";
import { gases, rmsSpeed, missions, missionSolved, comparison } from "./discovery.js";
import { scenes, startScene, setSceneValue } from "./scenes.js";
import { normalizeControls, resetPhysicalControls, effectiveRms, pressureDisplay } from "./environment.js";
import { initTuning } from "./tuning.js";
import { enhanceSelects } from "./themed-select.js";
import { sig, niceTicks, yTicks } from "./format.js";
import { invariantFor, isStable, summarize, theoryAt } from "./analysis.js";
import { questions, grade } from "./quiz.js";
const $ = (id) => document.getElementById(id),
  page = document.body.dataset.page;
// localStorage conserva los datos al cerrar la pestaña; si no está disponible, se usa sessionStorage.
const storage = (() => {
  try {
    localStorage.setItem("particlelab-test", "1");
    localStorage.removeItem("particlelab-test");
    return localStorage;
  } catch {
    return sessionStorage;
  }
})();
const session = loadSession(storage);
session.controls = normalizeControls(session.controls);
const names = { T: "Temperatura", V: "Volumen", n: "Cantidad de gas" },
  units = { T: "K", V: "L", n: "mol" },
  increments = { T: 1, V: 0.1, n: 0.001 };
const fmt = (key, value) => Number(value.toFixed(key === "n" ? 5 : key === "V" ? 3 : 2)).toString();
const persist = () => saveSession(storage, session);
// Otra pestaña guardó: se adoptan sus registros y retos para no borrarlos en el siguiente guardado.
// El estado de trabajo (situación, variables, práctica) sigue siendo propio de cada pestaña.
addEventListener("storage", (event) => {
  if (event.key !== storageKey || !event.newValue) return;
  const other = loadSession(storage);
  session.records = other.records;
  session.solved = other.solved;
  updateCount();
  document.dispatchEvent(new Event("recordschange"));
});
const calm = matchMedia("(prefers-reduced-motion: reduce)");
// Pequeño pulso para señalar que un valor cambió.
function pulse(el) {
  if (!calm.matches && el.animate)
    el.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], {
      duration: 260,
      easing: "ease-out",
    });
}
function updateCount() {
  const before = Number($("nav-count").textContent);
  $("nav-count").textContent = session.records.length;
  if (session.records.length > before) pulse($("nav-count"));
  $("nav-count").hidden = !session.records.length;
}
function toast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $("toast").classList.remove("visible"), 2600);
}
document.querySelector(`[data-nav="${page}"]`)?.setAttribute("aria-current", "page");
// En móvil la navegación se desliza: deja visible la página actual.
const current = document.querySelector("nav [aria-current]"),
  navBar = current?.parentElement;
if (navBar && navBar.scrollWidth > navBar.clientWidth)
  navBar.scrollLeft +=
    current.getBoundingClientRect().left -
    navBar.getBoundingClientRect().left -
    (navBar.clientWidth - current.offsetWidth) / 2;
const navEnd = () =>
  navBar?.classList.toggle("at-end", navBar.scrollLeft + navBar.clientWidth >= navBar.scrollWidth - 2);
navBar?.addEventListener("scroll", navEnd, { passive: true });
navEnd();
// Tema claro para proyector; se guarda por navegador y avisa a quien dibuja con los colores del tema.
function setTheme(theme, save = true) {
  if (save) {
    document.documentElement.classList.add("theme-fade");
    clearTimeout(setTheme.timer);
    setTheme.timer = setTimeout(() => document.documentElement.classList.remove("theme-fade"), 400);
  }
  if (theme === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  if (save)
    try {
      localStorage.setItem("particlelab-theme", theme);
    } catch {}
  const button = $("theme-toggle"),
    light = theme === "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? "#f6f0e4" : "#18171c");
  // El logo es un <img> y no hereda las variables CSS: se cambia de archivo.
  for (const img of document.querySelectorAll('img[src="logo.svg"], img[src="logo-claro.svg"]'))
    img.src = light ? "logo-claro.svg" : "logo.svg";
  button.setAttribute("aria-pressed", String(light));
  button.textContent = light ? "◑ Tema oscuro" : "◐ Tema claro";
  document.dispatchEvent(new Event("themechange"));
}
const themeButton = document.createElement("button");
themeButton.id = "theme-toggle";
themeButton.className = "quiet theme-toggle";
document.querySelector(".topbar").append(themeButton);
themeButton.addEventListener("click", () =>
  setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light"),
);
setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark", false);
updateCount();
if (page === "home") initHome();
if (page === "lab") initLab();
if (page === "results") initResults();
if (page === "learn") initLearn();

function initLearn() {
  // Las curvas se dibujan al entrar en pantalla.
  const laws = document.querySelectorAll(".law");
  if ("IntersectionObserver" in window) {
    const seen = new IntersectionObserver((entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.classList.add("drawn");
          seen.unobserve(e.target);
        }
    });
    laws.forEach((law) => seen.observe(law));
  } else laws.forEach((law) => law.classList.add("drawn"));
  const form = $("quiz");
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  for (const q of questions) {
    const fieldset = el("fieldset");
    fieldset.append(el("legend", { textContent: q.prompt }));
    q.options.forEach((option, i) => {
      const label = el("label"),
        input = el("input", { type: "radio", name: q.id, value: String(i) });
      label.append(input, option);
      fieldset.append(label);
    });
    const why = el("p", { className: "quiz-why", id: `why-${q.id}`, hidden: true });
    fieldset.setAttribute("aria-describedby", why.id);
    fieldset.append(why);
    form.append(fieldset);
  }
  const actions = el("div", { className: "quiz-actions" }),
    check = el("button", { type: "submit", className: "primary", textContent: "Comprobar" }),
    reset = el("button", { type: "reset", className: "outline", textContent: "Reiniciar" }),
    score = el("p", { id: "quiz-score" });
  score.setAttribute("role", "status");
  actions.append(check, reset, score);
  form.append(actions);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answers = {};
    for (const q of questions) {
      const chosen = form.elements[q.id].value;
      if (chosen !== "") answers[q.id] = Number(chosen);
    }
    const result = grade(answers);
    for (const r of result.results) {
      const q = questions.find((item) => item.id === r.id),
        why = $(`why-${r.id}`),
        answered = r.id in answers;
      why.hidden = false;
      why.dataset.correct = String(r.correct);
      why.replaceChildren(
        el("strong", {
          textContent: r.correct ? "Correcto. " : answered ? "Incorrecto. " : "Sin responder. ",
        }),
        r.correct ? q.why : `Respuesta: ${q.options[q.answer]}. ${q.why}`,
      );
    }
    score.textContent = `${result.correct} de ${result.total} correctas.`;
  });
  form.addEventListener("reset", () => {
    for (const q of questions) $(`why-${q.id}`).hidden = true;
    score.textContent = "";
  });
}

function initHome() {
  // Animación decorativa: un recipiente lleno con condiciones fijas.
  const field = new ParticleField($("home-particles"), () => ({ T: 300, V: 30, n: 0.03 }));
  field.reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  field.paused = field.reduced;
}

function initLab() {
  const request = new URLSearchParams(location.search).get("iniciar");
  if (request && experiments[request]) {
    beginExperiment(session, request);
    session.paused = false;
    persist();
    history.replaceState(null, "", "simulador.html");
  }
  const sceneRequest = new URLSearchParams(location.search).get("situacion");
  if (scenes[sceneRequest]) {
    startScene(session, sceneRequest);
    session.paused = false;
    persist();
    history.replaceState(null, "", "simulador.html");
  }
  if (!scenes[session.scene]) session.scene = null;
  const getScene = () => scenes[session.scene];
  const displayValue = (key, value) =>
    key === "T" && session.temperatureUnit !== "K" ? Number((value - 273.15).toFixed(2)) : value;
  const displayUnit = (key) => (key === "T" && session.temperatureUnit !== "K" ? "°C" : units[key]);
  const displayFormat = (key, value) => (key === "T" ? String(displayValue(key, value)) : fmt(key, value));
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const field = new ParticleField($("particles"), () => session.state);
  field.paused = session.paused;
  field.reduced = session.reduced || media.matches;
  field.gas = gases[session.gas] ? session.gas : "Air";
  field.trace = session.trace;
  session.gas = field.gas;
  session.solved = Array.isArray(session.solved)
    ? session.solved.filter((id) => missions.some((m) => m.id === id))
    : [];
  if (!missions.some((m) => m.id === session.mission)) session.mission = null;
  $("gas-select").value = session.gas;
  $("gas-select").addEventListener("change", () => {
    session.gas = $("gas-select").value;
    field.gas = session.gas;
    field.trail = [];
    persist();
    update();
    toast("A la misma T, V y n, cambiar de gas no altera la presión ideal.");
  });
  $("trace").setAttribute("aria-pressed", String(session.trace));
  $("trace").textContent = session.trace ? "◎ Siguiendo partícula" : "◎ Seguir una partícula";
  $("trace").addEventListener("click", () => {
    session.trace = !session.trace;
    field.trace = session.trace;
    field.trail = [];
    $("trace").setAttribute("aria-pressed", String(session.trace));
    $("trace").textContent = session.trace ? "◎ Siguiendo partícula" : "◎ Seguir una partícula";
    persist();
  });
  $("reduce").checked = field.reduced;
  $("reduce").addEventListener("change", () => {
    session.reduced = $("reduce").checked;
    field.reduced = session.reduced;
    persist();
  });
  let invalid = false,
    complete = false,
    tuning;
  function drawVariables() {
    const tabs = document.querySelector(".variable-tabs");
    tabs.replaceChildren();
    for (const key of ["T", "V", "n"]) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "variable-tab";
      b.dataset.axis = key;
      b.setAttribute("aria-pressed", String(session.axis === key));
      b.disabled =
        (!!session.mission && missions.find((m) => m.id === session.mission)?.axis !== key) ||
        (!!getScene() && getScene().axis !== key);
      b.innerHTML = `<span>${names[key]}</span><strong>${displayFormat(key, session.state[key])} <small>${displayUnit(key)}</small></strong>`;
      b.addEventListener("click", () => {
        session.axis = key;
        invalid = false;
        persist();
        drawVariables();
        drawControl();
        update();
      });
      tabs.append(b);
    }
  }
  function drawControl() {
    $("control-fields").replaceChildren();
    if (session.mode !== "free") return;
    const key = session.axis,
      scene = getScene(),
      range = scene?.range || limits[key],
      [min, max] = range.map((v) => displayValue(key, v)),
      step = key === "T" ? 0.01 : key === "V" ? 0.01 : increments[key];
    $("control-fields").innerHTML =
      `<div class="value-editor"><label class="sr-only" for="value-number">${names[key]} en ${displayUnit(key)}</label><input id="value-number" type="number" min="${min}" max="${max}" step="${step}" value="${displayFormat(key, session.state[key])}" aria-describedby="value-error">${key === "T" ? `<button class="outline unit-toggle" id="temperature-unit" aria-label="${displayUnit(key)}: cambiar unidad de temperatura">${displayUnit(key)} ⇄</button>` : `<span>${units[key]}</span>`}</div><input id="value-range" type="range" min="${min}" max="${max}" step="${step}" value="${displayValue(key, session.state[key])}" aria-label="${names[key]} en ${displayUnit(key)}"><div class="range-labels"><span>${key === "T" ? Math.ceil(min) : min} ${displayUnit(key)}</span><span>${key === "T" ? Math.floor(max) : max} ${displayUnit(key)}</span></div><p id="value-error" role="alert"></p>`;
    if (key === "T")
      $("temperature-unit").addEventListener("click", () => {
        session.temperatureUnit = session.temperatureUnit === "K" ? "C" : "K";
        invalid = false;
        persist();
        drawVariables();
        drawControl();
        update();
        $("temperature-unit").focus();
      });
    for (const kind of ["number", "range"])
      $("value-" + kind).addEventListener("input", () => {
        const input = $("value-" + kind),
          value = Number(input.value);
        invalid =
          input.value.trim() === "" ||
          !Number.isFinite(value) ||
          value < min ||
          value > max ||
          input.validity.stepMismatch;
        $("value-number").setAttribute("aria-invalid", String(invalid));
        $("value-error").textContent = invalid ? `Usa un valor de ${min} a ${max} ${displayUnit(key)}.` : "";
        $("mission-feedback").textContent = "";
        if (invalid) {
          $("record").disabled = true;
          $("check-mission").disabled = true;
          return;
        }
        const modelValue =
          key === "T" && session.temperatureUnit !== "K" ? Number((value + 273.15).toFixed(5)) : value;
        session.state = scene
          ? setSceneValue(scene, session.state, modelValue, session.controls.outsideP)
          : { ...session.state, [key]: modelValue };
        $("value-" + (kind === "number" ? "range" : "number")).value = value;
        persist();
        for (const k of ["T", "V", "n"])
          document.querySelector(`[data-axis="${k}"] strong`).innerHTML =
            `${displayFormat(k, session.state[k])} <small>${displayUnit(k)}</small>`;
        update();
      });
  }
  // En móvil, una barra fija repite la presión y el botón de guardar cuando salen de la pantalla.
  const offscreen = new Set();
  const watcher = new IntersectionObserver((entries) => {
    for (const entry of entries)
      entry.isIntersecting ? offscreen.delete(entry.target) : offscreen.add(entry.target);
    $("mobile-bar").hidden = !matchMedia("(max-width: 700px)").matches || offscreen.size === 0;
  });
  for (const el of [document.querySelector(".pressure"), $("record")]) watcher.observe(el);
  $("mobile-record").addEventListener("click", () => $("record").click());
  function update() {
    updateView();
    $("mobile-pressure").textContent = $("pressure").textContent;
    $("mobile-unit").textContent = session.controls.pressureUnit;
    $("mobile-variable").textContent =
      session.mode === "free"
        ? `${session.axis} = ${displayFormat(session.axis, session.state[session.axis])} ${displayUnit(session.axis)}`
        : $("progress").textContent;
    $("mobile-record").disabled = $("record").disabled;
    $("mobile-record").textContent = $("record").textContent.includes("resultados")
      ? "Ver resultados"
      : "Guardar";
  }
  function updateView() {
    const exp = experiments[session.mode],
      guided = session.mode !== "free",
      scene = getScene(),
      cfg = session.controls;
    field.scene = scene;
    field.maxVolume = scene?.shape === "ball" ? 12 : scene?.maxVolume || 30;
    field.controls = cfg;
    document.querySelectorAll("#free-controls .control-caption").forEach((el) => (el.hidden = !!scene));
    $("reset").textContent = scene ? "↺ Reiniciar esta situación" : "↺ Restablecer condiciones";
    $("scene-actions").hidden = !scene;
    $("scene-info").hidden = !scene;
    document.querySelector(".pressure>.eyebrow").textContent = scene
      ? "PRESIÓN INTERIOR"
      : "PRESIÓN CALCULADA";
    if (scene) {
      $("scene-minus").textContent = scene.minus;
      $("scene-plus").textContent = scene.plus;
      $("scene-limit").textContent = scene.limit;
      $("scene-minus").disabled = session.state[scene.axis] <= scene.range[0] + 1e-8;
      $("scene-plus").disabled = session.state[scene.axis] >= scene.range[1] - 1e-8;
      for (const [id, isPrimary] of [
        ["scene-minus", scene.kind === "piston"],
        ["scene-plus", scene.kind !== "piston"],
      ]) {
        $(id).classList.toggle("primary", isPrimary);
        $(id).classList.toggle("outline", !isPrimary);
      }
    }
    const piston = $("piston-handle"),
      pistonRange = scene?.kind === "piston" ? scene.range : limits.V;
    piston.hidden =
      guided || (!!scene && scene.kind !== "piston") || (!!session.mission && session.axis !== "V");
    piston.style.left = `calc(${(100 * session.state.V) / field.maxVolume}% + ${12 - (44 * session.state.V) / field.maxVolume}px)`;
    piston.setAttribute("aria-valuemin", pistonRange[0]);
    piston.setAttribute("aria-valuemax", pistonRange[1]);
    piston.setAttribute("aria-valuenow", session.state.V);
    piston.setAttribute("aria-valuetext", `${session.state.V.toFixed(2)} litros`);
    document.querySelector(".scale").textContent = scene ? scene.scale : "VOLUMEN VARIABLE →";
    $("free-controls").hidden = guided;
    $("guided-controls").hidden = !guided;
    $("reset").hidden = guided;
    const shown = sig(pressureDisplay(pressure(session.state), cfg.pressureUnit));
    if ($("pressure").textContent !== shown) {
      if ($("pressure").textContent) pulse($("pressure"));
      $("pressure").textContent = shown;
    }
    document.querySelector(".pressure>div>span").textContent = cfg.pressureUnit;
    $("particle-count").textContent = Math.max(
      30,
      Math.min(450, Math.round(particleCount(session.state.n) * cfg.detail)),
    );
    $("rms-readout").textContent =
      `vᵣₘₛ ≈ ${Math.round(effectiveRms(session.state.T, session.gas, cfg.helium))} m/s`;
    const airOption = $("gas-select").querySelector('[value="Air"]'),
      airLabel = cfg.helium > 0 ? `Aire + ${Math.round(cfg.helium * 100)} % He` : "Aire";
    if (airOption.textContent !== airLabel) airOption.textContent = airLabel;
    const ref = session.reference;
    $("comparison-panel").hidden = !ref;
    $("pin-reference").textContent = ref ? "↺ Actualizar referencia" : "＋ Comparar con este estado";
    if (ref) {
      const expansion = scene?.kind === "flexible";
      $("reference-pressure").previousElementSibling.textContent = expansion
        ? "Volumen de referencia"
        : "Presión de referencia";
      $("reference-pressure").textContent = expansion ? `${fmt("V", ref.V)} L` : `${sig(pressure(ref))} atm`;
      $("comparison-ratio").textContent =
        `${(expansion ? session.state.V / ref.V : comparison(ref, session.state)).toFixed(2)}×`;
    }
    renderMission();
    tuning?.sync();
    $("pause").textContent = field.paused ? "▷ Reanudar" : "Ⅱ Pausar";
    $("pause").setAttribute("aria-pressed", String(field.paused));
    $("animation-status").textContent = field.paused ? "En pausa" : "En movimiento";
    $("lab-eyebrow").hidden = !!scene;
    $("lab-eyebrow").textContent = guided ? exp.name.toUpperCase() : "EXPLORACIÓN LIBRE";
    $("lab-title").textContent = scene ? scene.title : guided ? exp.question : "¿Qué quieres cambiar?";
    $("lab-link").textContent = guided ? "Salir al modo libre →" : "Elegir otra situación →";
    $("lab-link").href = guided ? "simulador.html?iniciar=free" : "situaciones.html";
    if (!guided) {
      const texts = {
        T: "Más temperatura → más presión, si mantienes el volumen y la cantidad de gas.",
        V: "Más volumen → menos presión, si mantienes la temperatura y la cantidad de gas.",
        n: "Más gas → más presión, si mantienes la temperatura y el volumen.",
      };
      const count = session.records.filter(
        (r) => r.mode === "free" && (r.scene || null) === (session.scene || null),
      ).length;
      $("change-explanation").textContent = scene ? scene.explanation : texts[session.axis];
      $("record").textContent = "Guardar este momento";
      $("record").disabled = invalid;
      $("notice").textContent = `${count} ${count === 1 ? "registro guardado" : "registros guardados"}`;
      complete = false;
      return;
    }
    const done = completedValues(session);
    $("progress").textContent = `${done.length} de 5 guardadas`;
    $("step-label").textContent = complete ? "EXPERIMENTO COMPLETO" : `PASO ${session.step + 1} DE 5`;
    $("steps").replaceChildren();
    exp.values.forEach((value, i) => {
      const b = document.createElement("button");
      b.className = "step" + (i === session.step ? " current" : "") + (done.includes(value) ? " done" : "");
      b.textContent = done.includes(value) ? "✓" : String(i + 1);
      b.setAttribute(
        "aria-label",
        `Paso ${i + 1}: ${fmt(exp.axis, value)} ${exp.unit}${done.includes(value) ? ", guardado" : ""}`,
      );
      if (i === session.step && !complete) b.setAttribute("aria-current", "step");
      b.addEventListener("click", () => {
        session.step = i;
        session.state = experimentState(session.mode, value);
        complete = false;
        persist();
        update();
      });
      $("steps").append(b);
    });
    $("target-value").textContent = complete
      ? "¡Serie completa!"
      : `${names[exp.axis]}: ${fmt(exp.axis, session.state[exp.axis])} ${exp.unit}`;
    $("fixed-values").textContent =
      "Constantes: " +
      Object.entries(exp.locks)
        .map(([key, v]) => `${names[key].toLowerCase()} ${fmt(key, v)} ${units[key]}`)
        .concat(exp.constantP ? [`presión ${exp.constantP} atm`] : [])
        .join(" · ");
    $("change-explanation").textContent = complete
      ? "Cinco mediciones listas. Mira el patrón en Resultados."
      : "Observa el gas y guarda para pasar al siguiente paso.";
    $("record").disabled = false;
    $("record").textContent = complete
      ? "Ver resultados →"
      : done.includes(session.state[exp.axis])
        ? "Actualizar medición y continuar"
        : "Guardar y continuar →";
    $("view-results").hidden = complete;
    $("notice").textContent = complete
      ? "Puedes volver a cualquier paso para revisar o actualizar un dato."
      : "Las condiciones ya guardadas aparecen con una marca ✓.";
  }
  $("pause").addEventListener("click", () => {
    field.paused = !field.paused;
    session.paused = field.paused;
    persist();
    update();
  });
  $("reset").addEventListener("click", () => {
    session.state = { ...(getScene()?.start || defaults) };
    session.controls = resetPhysicalControls(session.controls);
    tuning?.resetErrors();
    session.mission = null;
    session.paused = false;
    field.paused = false;
    invalid = false;
    persist();
    drawVariables();
    drawControl();
    update();
    toast("Volviste al estado inicial. Tus registros se conservan.");
  });
  $("record").addEventListener("click", () => {
    if (invalid) return;
    if (complete) {
      location.href = "resultados.html";
      return;
    }
    const row = recordMeasurement(session);
    persist();
    updateCount();
    if (session.mode === "free") {
      update();
      toast(`Medición guardada · ${sig(row.P)} atm`);
      return;
    }
    const next = nextMissing(session);
    if (next < 0) complete = true;
    else {
      session.step = next;
      session.state = experimentState(session.mode, experiments[session.mode].values[next]);
    }
    persist();
    update();
    toast(
      complete
        ? "Experimento completo. Tus resultados están listos."
        : `Medición guardada. Continúa con el paso ${next + 1}.`,
    );
  });
  function renderMission() {
    const mission = missions.find((m) => m.id === session.mission);
    $("mission-panel").hidden = !mission;
    $("open-missions").hidden = session.mode !== "free";
    $("mission-score").textContent = `${session.solved.length}/${missions.length}`;
    if (!mission) return;
    $("mission-tag").textContent = "RETO RÁPIDO";
    $("mission-title").textContent = mission.title;
    $("mission-prompt").textContent = mission.prompt;
    $("mission-hint").textContent = mission.hint;
    $("mission-target").textContent =
      `${sig(pressureDisplay(mission.target, session.controls.pressureUnit))} ${session.controls.pressureUnit}`;
    if (invalid) $("check-mission").disabled = true;
    else $("check-mission").disabled = false;
  }
  $("pin-reference").addEventListener("click", () => {
    session.reference = { ...session.state };
    persist();
    update();
    toast("Referencia guardada. Cambia una variable y compara.");
  });
  $("clear-reference").addEventListener("click", () => {
    session.reference = null;
    persist();
    update();
  });
  const randomMission = document.createElement("button");
  randomMission.id = "random-mission";
  randomMission.className = "outline random-mission";
  randomMission.textContent = "✧ Probar un reto al azar";
  $("mission-options").before(randomMission);
  randomMission.addEventListener("click", () => {
    const pending = missions.filter((m) => !session.solved.includes(m.id)),
      pool = pending.length ? pending : missions,
      choice = pool[Math.floor(Math.random() * pool.length)];
    $("mission-options").querySelector(`[data-mission="${choice.id}"]`).click();
  });
  $("open-missions").addEventListener("click", () => {
    $("mission-options").replaceChildren();
    for (const mission of missions) {
      const button = document.createElement("button");
      button.className = "mission-option";
      button.dataset.mission = mission.id;
      button.innerHTML = `<strong>${mission.title}${session.solved.includes(mission.id) ? " ✓" : ""}</strong><span>${mission.prompt}</span>`;
      button.addEventListener("click", () => {
        session.controls = resetPhysicalControls(session.controls);
        tuning?.resetErrors();
        session.mode = "free";
        session.scene = null;
        session.mission = mission.id;
        session.axis = mission.axis;
        session.state = { ...mission.start };
        session.reference = null;
        invalid = false;
        complete = false;
        $("mission-feedback").textContent = "";
        $("missions-dialog").close();
        persist();
        drawVariables();
        drawControl();
        update();
        $("mission-title").focus();
      });
      $("mission-options").append(button);
    }
    $("missions-dialog").showModal();
  });
  $("check-mission").addEventListener("click", () => {
    const mission = missions.find((m) => m.id === session.mission);
    if (!mission || invalid) return;
    if (missionSolved(mission, session.state)) {
      if (!session.solved.includes(mission.id)) {
        session.solved.push(mission.id);
        field.burst = 1;
      }
      $("mission-feedback").textContent = `✓ ¡Objetivo conseguido! ${mission.why}`;
      persist();
      renderMission();
    } else {
      $("mission-feedback").textContent =
        pressure(session.state) > mission.target
          ? "Tu presión aún es demasiado alta. Ajusta la variable y vuelve a comprobar."
          : "Tu presión aún es demasiado baja. Ajusta la variable y vuelve a comprobar.";
    }
  });
  $("leave-mission").addEventListener("click", () => {
    session.mission = null;
    persist();
    drawVariables();
    drawControl();
    update();
  });
  function changeScene(direction) {
    const scene = getScene();
    if (!scene) return;
    const step =
      scene.axis === "n"
        ? session.controls.pulse
        : scene.axis === "T"
          ? session.controls.temperatureStep
          : session.controls.pistonStep;
    const value = Math.max(
      scene.range[0],
      Math.min(scene.range[1], Number((session.state[scene.axis] + direction * step).toFixed(5))),
    );
    session.state = setSceneValue(scene, session.state, value, session.controls.outsideP);
    invalid = false;
    persist();
    drawVariables();
    drawControl();
    update();
  }
  $("scene-minus").addEventListener("click", () => changeScene(-1));
  $("scene-plus").addEventListener("click", () => changeScene(1));
  function movePiston(value) {
    const scene = getScene(),
      range = scene?.kind === "piston" ? scene.range : limits.V;
    value = Number(Math.max(range[0], Math.min(range[1], value)).toFixed(2));
    session.axis = "V";
    session.state = scene
      ? setSceneValue(scene, session.state, value, session.controls.outsideP)
      : { ...session.state, V: value };
    invalid = false;
    $("mission-feedback").textContent = "";
    persist();
    drawVariables();
    drawControl();
    update();
  }
  const handle = $("piston-handle");
  handle.addEventListener("pointerdown", (ev) => {
    handle.setPointerCapture(ev.pointerId);
  });
  handle.addEventListener("pointermove", (ev) => {
    if (!handle.hasPointerCapture(ev.pointerId)) return;
    const rect = $("particles").getBoundingClientRect();
    movePiston((field.maxVolume * (ev.clientX - rect.left - 22)) / (rect.width - 44));
  });
  handle.addEventListener("pointerup", (ev) => {
    if (handle.hasPointerCapture(ev.pointerId)) handle.releasePointerCapture(ev.pointerId);
  });
  handle.addEventListener("keydown", (ev) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(ev.key)) {
      ev.preventDefault();
      const range = getScene()?.range || limits.V;
      movePiston(
        ev.key === "Home"
          ? range[0]
          : ev.key === "End"
            ? range[1]
            : session.state.V +
              (ev.key === "ArrowRight" ? 1 : -1) * (getScene() ? session.controls.pistonStep : 0.1),
      );
    }
  });
  tuning = initTuning({
    session,
    field,
    getScene,
    isLocked: () => session.mode !== "free" || !!session.mission,
    notify: toast,
    onChange: (redraw) => {
      invalid = false;
      persist();
      if (redraw) {
        drawVariables();
        drawControl();
      }
      update();
    },
  });
  const openMissions = new URLSearchParams(location.search).has("retos");
  if (openMissions) {
    history.replaceState(null, "", "simulador.html");
    if (session.mode !== "free") beginExperiment(session, "free");
    persist();
  }
  document.addEventListener("recordschange", () => {
    complete = session.mode !== "free" && nextMissing(session) < 0;
    update();
  });
  complete = session.mode !== "free" && nextMissing(session) < 0;
  drawVariables();
  drawControl();
  update();
  if (openMissions) $("open-missions").click();
}

function initResults() {
  for (const [id, scene] of Object.entries(scenes)) {
    const option = document.createElement("option");
    option.value = "scene:" + id;
    option.textContent = scene.title;
    $("result-mode").append(option);
  }
  const labels = new Map([...$("result-mode").options].map((o) => [o, o.textContent]));
  function updateLabels() {
    for (const [option, label] of labels) {
      const count = session.records.filter((row) => seriesKey(row) === option.value).length;
      option.textContent = count ? `${label} (${count})` : label;
    }
  }
  let mode = defaultSeries(session.records, session.scene ? "scene:" + session.scene : session.mode);
  updateLabels();
  $("result-mode").value = mode;
  const selectedScene = () => (mode.startsWith("scene:") ? scenes[mode.slice(6)] : null);
  const rowsForMode = () =>
    session.records.filter((row) =>
      selectedScene() ? row.scene === mode.slice(6) : row.mode === mode && !row.scene,
    );
  function render() {
    const rows = rowsForMode();
    $("row-count").textContent = `${rows.length} ${rows.length === 1 ? "registro" : "registros"}`;
    $("export").disabled = !session.records.length;
    $("results-empty").hidden = !!rows.length;
    $("results-content").hidden = !rows.length;
    if (!rows.length) return;
    const scene = selectedScene(),
      axis = chartAxis(rows, scene, mode),
      inv = invariantFor(axis, experiments[mode]?.constantP ? "flexible" : scene?.kind),
      showInvariant = !!scene || mode !== "free" || varyingKeys(rows).length === 1;
    $("invariant-title").textContent = `${inv.label} (${inv.unit})`;
    $("invariant-title").hidden = !showInvariant;
    $("rows").replaceChildren();
    for (const row of rows) {
      const tr = document.createElement("tr");
      const gasName =
        row.gas === "Air" && row.helium > 0
          ? `Aire + ${Math.round(row.helium * 100)}% He`
          : gases[row.gas]?.name || "Ideal";
      const values = [
        gasName,
        Number(row.T.toFixed(2)),
        Number(row.V.toFixed(3)),
        fmt("n", row.n),
        row.P.toFixed(5),
      ];
      if (showInvariant) values.push(inv.value(row).toPrecision(5));
      for (const value of values) {
        const td = document.createElement("td");
        td.textContent = value;
        tr.append(td);
      }
      $("rows").append(tr);
    }
    $("interpretation").textContent = scene
      ? scene.explanation +
        " " +
        scene.limit +
        " Si cambias el entorno o el recipiente, pueden variar otras condiciones: las cantidades PV, P/T o V/T no tienen por qué mantenerse constantes."
      : experiments[mode].interpretation;
    if (!scene && mode === "free" && varyingKeys(rows).length > 1)
      $("interpretation").textContent +=
        " Estos registros cambian más de una variable, así que la gráfica no aísla una sola relación.";
    const yKey = scene?.kind === "flexible" || experiments[mode]?.constantP ? "V" : "P",
      stable = isStable(rows, axis, yKey);
    $("linearize").hidden = axis !== "V" || yKey !== "P";
    $("linearize").setAttribute("aria-pressed", String(linear));
    $("summary").hidden = !showInvariant;
    if (showInvariant) {
      const { mean, deviation, theory } = summarize(rows, inv);
      $("summary").innerHTML =
        `<div><dt>${inv.label} promedio</dt><dd>${sig(mean)} ${inv.unit}</dd></div>` +
        `<div><dt>Variación entre registros</dt><dd>${(deviation * 100).toFixed(2)} %</dd></div>` +
        (stable
          ? `<div><dt>Modelo (${inv.formula})</dt><dd>${sig(theory)} ${inv.unit}</dd></div>`
          : `<div><dt>Modelo</dt><dd>Las condiciones cambiaron entre registros.</dd></div>`);
    }
    renderChart(rows, axis, yKey, scene, stable, linear && axis === "V" && yKey === "P");
  }
  let linear = false;
  $("linearize").addEventListener("click", () => {
    linear = !linear;
    $("linearize").textContent = linear ? "Ver P vs. V" : "Ver P vs. 1/V";
    render();
  });
  $("download-svg").addEventListener("click", async () => download(await chartSvg(), "image/svg+xml", "svg"));
  $("download-png").addEventListener("click", async () => {
    const img = new Image(),
      url = URL.createObjectURL(new Blob([await chartSvg()], { type: "image/svg+xml" }));
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => download(blob, "image/png", "png"));
    };
    img.src = url;
  });
  // Un SVG dibujado en <img> no puede usar las fuentes de la página: Lora se incrusta como data URL.
  let fontData;
  function loraFace() {
    fontData ??= fetch("fonts/lora-latin-wght-normal.woff2")
      .then((r) => (r.ok ? r.blob() : Promise.reject()))
      .then(
        (blob) =>
          new Promise((ok) => {
            const reader = new FileReader();
            reader.onload = () => ok(reader.result);
            reader.readAsDataURL(blob);
          }),
      )
      .catch(() => null);
    return fontData;
  }
  async function chartSvg() {
    const svg = $("chart").querySelector("svg").cloneNode(true),
      bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const [, , width, height] = svg.getAttribute("viewBox").split(" ");
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    svg.setAttribute("font-family", "Lora, Georgia, serif");
    bg.setAttribute("width", "100%");
    bg.setAttribute("height", "100%");
    bg.setAttribute("fill", chartColors().bg);
    svg.prepend(bg);
    const font = await loraFace();
    if (font) {
      const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
      style.textContent = `@font-face{font-family:Lora;font-weight:400 700;src:url(${font}) format("woff2")}`;
      svg.prepend(style);
    }
    return new XMLSerializer().serializeToString(svg);
  }
  function download(data, type, ext) {
    const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type })),
      a = document.createElement("a"),
      name = $("chart-title")
        .textContent.toLowerCase()
        .normalize("NFD")
        .replace(/[^a-z0-9̀-ͯ]+/g, "-")
        .replace(/[̀-ͯ]/g, "");
    a.href = url;
    a.download = `particlelab-${name}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  $("result-mode").addEventListener("change", () => {
    mode = $("result-mode").value;
    render();
  });
  $("export").addEventListener("click", () => {
    if (!session.records.length) return;
    const url = URL.createObjectURL(new Blob([csv(session.records)], { type: "text/csv;charset=utf-8;" })),
      a = document.createElement("a");
    a.href = url;
    a.download = "particlelab-mediciones.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("CSV descargado con todas tus mediciones.");
  });
  $("import").addEventListener("click", () => $("import-file").click());
  $("import-file").addEventListener("change", async () => {
    const file = $("import-file").files[0];
    $("import-file").value = "";
    if (!file) return;
    try {
      const added = importRecords(
        session,
        parseCsv(await file.text(), { scenes: Object.keys(scenes), gases: Object.keys(gases) }),
      );
      persist();
      updateCount();
      updateLabels();
      if (added) mode = seriesKey(session.records.at(-1));
      $("result-mode").value = mode;
      $("result-mode").dispatchEvent(new Event("change"));
      toast(
        added === 1
          ? "Se importó 1 registro."
          : added
            ? `Se importaron ${added} registros.`
            : "Esos registros ya estaban guardados.",
      );
    } catch (error) {
      toast(`No se pudo importar: ${error.message}`);
    }
  });
  $("clear").addEventListener("click", () => $("delete-dialog").showModal());
  $("delete-dialog").addEventListener("close", () => {
    if ($("delete-dialog").returnValue !== "delete") return;
    const selected = new Set(rowsForMode());
    session.records = session.records.filter((r) => !selected.has(r));
    persist();
    updateCount();
    updateLabels();
    render();
    toast("Serie eliminada. Las demás se conservan.");
  });
  document.addEventListener("themechange", () => rowsForMode().length && render());
  document.addEventListener("recordschange", () => {
    updateLabels();
    render();
  });
  // Al imprimir se usa el tema claro para que la gráfica salga legible en papel.
  let printTheme = null;
  // Chrome puede repetir beforeprint antes de afterprint; solo cuenta el primero.
  addEventListener("beforeprint", () => {
    if (printTheme) return;
    printTheme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    if (printTheme === "dark") setTheme("light", false);
  });
  addEventListener("afterprint", () => {
    if (printTheme === "dark") setTheme("dark", false);
    printTheme = null;
  });
  $("print").addEventListener("click", () => print());
  let width = $("chart").clientWidth;
  addEventListener("resize", () => {
    if (Math.abs($("chart").clientWidth - width) < 40) return;
    width = $("chart").clientWidth;
    render();
  });
  render();
}
function chartAxis(rows, scene, mode) {
  if (scene) return scene.axis;
  if (mode !== "free") return experiments[mode].axis;
  const varying = varyingKeys(rows);
  return varying.length === 1 ? varying[0] : session.axis;
}
function chartColors() {
  const css = getComputedStyle(document.body),
    get = (name) => css.getPropertyValue(name).trim();
  return {
    bg: get("--panel"),
    grid: get("--line"),
    text: get("--muted"),
    title: get("--ink"),
    accent: get("--mint"),
  };
}
function renderChart(rows, axis, yKey, scene, stable, linear) {
  const c = chartColors(),
    celsius = axis === "T" && session.temperatureUnit !== "K" && rows.every((r) => r.mode === "free"),
    toX = (v) => (linear ? 1 / v : celsius ? v - 273.15 : v),
    xUnit = linear ? "1/L" : celsius ? "°C" : units[axis],
    xLabel = linear ? "1/V" : axis,
    yName = yKey === "V" ? "Volumen" : "Presión";
  $("chart-title").textContent = linear
    ? "Presión vs. 1/volumen"
    : `${yName} vs. ${names[axis].toLowerCase()}`;
  // El ancho del SVG sigue al contenedor para que el texto no se encoja en móvil.
  const w = Math.round(Math.min(900, Math.max(320, $("chart").clientWidth || 900))),
    h = w < 600 ? 260 : 310,
    l = w < 600 ? 62 : 80,
    r = 25,
    t = 20,
    b = 55,
    // En Charles el eje empieza en 0 K para que se vea que la recta apunta al cero absoluto.
    charles = yKey === "V" && !scene,
    range = scene?.range || (charles ? [0, 500] : limits[axis]),
    [min, max] = linear
      ? [0, Math.max(...rows.map((row) => 1 / row.V)) * 1.1]
      : range.map((v) => (celsius ? v - 273.15 : v)),
    yAxis = yTicks(Math.max(...rows.map((r) => r[yKey])) * 1.05),
    ymax = yAxis.at(-1);
  const x = (v) => l + ((v - min) / (max - min)) * (w - l - r),
    y = (v) => h - b - (v / ymax) * (h - t - b);
  let html = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${yName} frente a ${linear ? "1/volumen" : names[axis]}, ${rows.length} puntos"><title>Predicciones del modelo de gas ideal</title>`;
  for (const yy of yAxis)
    html += `<line x1="${l}" x2="${w - r}" y1="${y(yy)}" y2="${y(yy)}" stroke="${c.grid}"/><text x="${l - 12}" y="${y(yy) + 5}" fill="${c.text}" text-anchor="end" font-size="13">${yy}</text>`;
  for (const xx of niceTicks(min, max))
    html += `<text x="${x(xx)}" y="${h - b + 23}" fill="${c.text}" text-anchor="middle" font-size="13">${xx}</text>`;
  if (stable) {
    // Curva del modelo con las condiciones del primer registro; en 1/V es una recta por el origen.
    const points = [];
    for (let i = 0; i <= 160; i++) {
      const px = min + ((max - min) * i) / 160,
        modelX = linear ? 1 / px : celsius ? px + 273.15 : px;
      if (!Number.isFinite(modelX) || modelX < (charles ? 0 : limits[axis][0]) - 1e-9) continue;
      const py = theoryAt(rows[0], axis, modelX, yKey);
      if (py <= ymax) points.push(`${x(px).toFixed(1)},${y(py).toFixed(1)}`);
    }
    html += `<polyline fill="none" stroke="${c.text}" stroke-width="1.5" stroke-dasharray="6 5" points="${points.join(" ")}"/>`;
  }
  if (stable && rows.length > 1)
    html += `<polyline fill="none" stroke="${c.accent}" stroke-width="2.5" points="${[...rows]
      .sort((a, b) => toX(a[axis]) - toX(b[axis]))
      .map((row) => `${x(toX(row[axis]))},${y(row[yKey])}`)
      .join(" ")}"/>`;
  for (const row of rows)
    html += `<circle cx="${x(toX(row[axis]))}" cy="${y(row[yKey])}" r="5" fill="${c.accent}"><title>${xLabel}: ${sig(toX(row[axis]))} ${xUnit}; ${yKey}: ${row[yKey].toFixed(5)} ${yKey === "V" ? "L" : "atm"}</title></circle>`;
  $("chart").innerHTML =
    html +
    `<text x="${(l + w - r) / 2}" y="${h - 5}" fill="${c.title}" text-anchor="middle" font-size="14">${xLabel} (${xUnit})</text><text x="18" y="${(t + h - b) / 2}" transform="rotate(-90 18 ${(t + h - b) / 2})" fill="${c.title}" text-anchor="middle" font-size="14">${yKey} (${yKey === "V" ? "L" : "atm"})</text></svg>`;
}
enhanceSelects();
