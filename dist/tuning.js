import { pressure } from "./model.js";
import {
  normalizeControls,
  controlRanges,
  advanceEnvironment,
  balloonAtPressure,
  derivedQuantities,
  pressureDisplay,
  weatherPresets,
} from "./environment.js";
const definitions = {
  environment: [
    ["outsideP", "Presión exterior", "atm", 0.05],
    ["ambientC", "Temperatura ambiente", "°C", 1],
    ["thermalRate", "Intercambio térmico", "s⁻¹", 0.01],
    ["valve", "Apertura de válvula", "%", 0.05],
    ["duration", "Tiempo que transcurre", "s", 1],
  ],
  object: [
    ["pulse", "Aire por pulsación", "mol", 0.005],
    ["temperatureStep", "Cambio de temperatura por toque", "°C", 1],
    ["pistonStep", "Recorrido por toque", "L", 0.01],
    ["helium", "Helio en el aire", "%", 0.05],
  ],
  view: [
    ["playback", "Velocidad de animación", "×", 0.25],
    ["trailLength", "Longitud del rastro", "puntos", 10],
    ["detail", "Detalle de partículas", "×", 0.1],
  ],
};
const help = {
  outsideP: "El globo cambia de tamaño; en objetos rígidos cambia la presión relativa al exterior.",
  ambientC: "El objeto se acerca a esta temperatura al simular un intervalo.",
  thermalRate: "0 aísla el objeto. Una respuesta mayor lo acerca antes al ambiente.",
  valve: "Intercambio idealizado con el exterior. No representa el caudal de una válvula real.",
  duration: "Cada aplicación avanza este número de segundos del modelo.",
  helium: "Mezcla molar de aire y helio. Cambia la masa y la rapidez, no PV = nRT.",
};
export function initTuning({ session, field, onChange, isLocked, getScene, notify }) {
  const opener = document.createElement("button");
  opener.id = "open-tuning";
  opener.className = "outline customize-button";
  opener.innerHTML = '<span aria-hidden="true">⚙</span> Personalizar';
  document.querySelector(".lab-actions").prepend(opener);
  const dialog = document.createElement("dialog");
  dialog.id = "tuning-dialog";
  dialog.className = "tuning-drawer";
  dialog.setAttribute("aria-labelledby", "tuning-title");
  dialog.innerHTML = `<header class="tuning-heading"><div><img src="${document.documentElement.dataset.theme === "light" ? "logo-claro.svg" : "logo.svg"}" width="30" height="30" alt=""><h2 id="tuning-title">A tu manera</h2></div><button id="close-tuning" class="icon-button" aria-label="Cerrar personalización">×</button></header><div class="tuning-preview" aria-label="Estado actual del objeto"><div><span>Presión</span><strong id="tune-pressure"></strong></div><div><span>Temperatura</span><strong id="tune-temperature"></strong></div><div><span>Volumen</span><strong id="tune-volume"></strong></div></div><div class="tuning-tabs" role="tablist" aria-label="Grupos de opciones"><button id="tab-environment" role="tab" aria-controls="panel-environment" aria-selected="true" data-tune-tab="environment">Entorno</button><button id="tab-object" role="tab" aria-controls="panel-object" aria-selected="false" tabindex="-1" data-tune-tab="object">Objeto</button><button id="tab-view" role="tab" aria-controls="panel-view" aria-selected="false" tabindex="-1" data-tune-tab="view">Vista</button></div><div class="tuning-body"><p id="tuning-lock" class="tuning-note" hidden>El entorno se mantiene fijo durante prácticas y retos. Puedes personalizar la vista.</p><section id="panel-environment" role="tabpanel" aria-labelledby="tab-environment"><div id="weather-options" class="weather-options"></div><div id="environment-fields"></div></section><section id="panel-object" role="tabpanel" aria-labelledby="tab-object" hidden><div id="capacity-field" hidden></div><div id="air-field" hidden></div><div id="object-fields"></div><div class="inside-metrics"><h3>Dentro del objeto</h3><dl><div><dt>Masa de gas</dt><dd id="metric-mass"></dd></div><div><dt>Densidad</dt><dd id="metric-density"></dd></div><div><dt>Presión sobre el exterior</dt><dd id="metric-gauge"></dd></div><div><dt>Energía de traslación</dt><dd id="metric-energy"></dd></div></dl></div></section><section id="panel-view" role="tabpanel" aria-labelledby="tab-view" hidden><p class="tuning-note">Estos controles cambian la representación, no las condiciones físicas.</p><div id="view-fields"></div><div class="tune-switches"><label><span>Flechas de movimiento</span><input type="checkbox" data-tune-toggle="arrows"></label><label><span>Resaltar rebotes</span><input type="checkbox" data-tune-toggle="collisions"></label><label><span>Brillo de partículas</span><input type="checkbox" data-tune-toggle="glow"></label></div><div class="pressure-unit-row"><label for="pressure-unit">Unidad de lectura</label><select id="pressure-unit"><option value="atm">Atmósferas · atm</option><option value="kPa">Kilopascales · kPa</option><option value="bar">Bares · bar</option></select><small>La tabla y el CSV conservan atm.</small></div></section></div><footer class="tuning-footer"><button id="apply-environment" class="primary"></button><div><button id="surprise-environment" class="quiet">✧ Sorpréndeme</button><button id="back-to-object" class="quiet">Volver al objeto →</button></div></footer>`;
  document.body.append(dialog);
  const $ = (id) => document.getElementById(id),
    invalid = new Set();
  let active = "environment";
  session.controls = normalizeControls(session.controls);
  function numericRow(key, label, unit, step, range, stateKey = null) {
    const [min, max] = range,
      percent = ["valve", "helium"].includes(key),
      shownMin = percent ? min * 100 : min,
      shownMax = percent ? max * 100 : max,
      shownStep = percent ? step * 100 : step;
    return `<div class="tune-control" data-tune-key="${key}"><div class="tune-control-heading"><label for="tune-${key}-number">${label}</label><div class="tune-value"><input id="tune-${key}-number" type="number" min="${shownMin}" max="${shownMax}" step="${shownStep}" data-tune="${key}" data-kind="number" ${stateKey ? `data-state="${stateKey}"` : ""} aria-describedby="error-${key}"><span>${unit}</span></div></div><input id="tune-${key}-range" type="range" min="${shownMin}" max="${shownMax}" step="${shownStep}" data-tune="${key}" data-kind="range" ${stateKey ? `data-state="${stateKey}"` : ""} aria-label="${label}"><p id="error-${key}" class="tune-error" role="alert"></p>${help[key] ? `<details class="tune-help"><summary>¿Qué cambia?</summary><p>${help[key]}</p></details>` : ""}</div>`;
  }
  for (const [group, defs] of Object.entries(definitions))
    $(group + "-fields").innerHTML = defs
      .map(([key, label, unit, step]) => numericRow(key, label, unit, step, controlRanges[key]))
      .join("");
  $("capacity-field").innerHTML = numericRow(
    "capacity",
    "Capacidad del recipiente",
    "L",
    0.05,
    [0.25, 10],
    "V",
  );
  $("air-field").innerHTML = numericRow("air", "Aire dentro del globo", "mol", 0.00001, [0.01, 0.1], "n");
  function showTab(name) {
    active = name;
    dialog.querySelectorAll("[data-tune-tab]").forEach((b) => {
      const selected = b.dataset.tuneTab === name;
      b.setAttribute("aria-selected", String(selected));
      b.tabIndex = selected ? 0 : -1;
    });
    for (const group of ["environment", "object", "view"]) $("panel-" + group).hidden = group !== name;
    dialog.querySelector(".tuning-body").scrollTop = 0;
    sync();
  }
  const tabs = [...dialog.querySelectorAll("[data-tune-tab]")];
  tabs.forEach((b, index) => {
    b.addEventListener("click", () => showTab(b.dataset.tuneTab));
    b.addEventListener("keydown", (e) => {
      if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        const next =
          e.key === "Home" ? 0 : e.key === "End" ? 2 : (index + (e.key === "ArrowRight" ? 1 : -1) + 3) % 3;
        showTab(tabs[next].dataset.tuneTab);
        tabs[next].focus();
      }
    });
  });
  function sync() {
    const cfg = session.controls,
      scene = getScene(),
      locked = isLocked();
    $("tuning-lock").hidden = !locked;
    $("tune-pressure").textContent =
      `${pressureDisplay(pressure(session.state), cfg.pressureUnit).toFixed(cfg.pressureUnit === "kPa" ? 1 : 3)} ${cfg.pressureUnit}`;
    $("tune-temperature").textContent = `${(session.state.T - 273.15).toFixed(1)} °C`;
    $("tune-volume").textContent = `${Number(session.state.V.toFixed(3))} L`;
    $("capacity-field").hidden = scene?.kind !== "rigid";
    // Si la situación ya cambia n, el control principal basta.
    $("air-field").hidden = scene?.kind !== "flexible" || scene.axis === "n";
    for (const input of dialog.querySelectorAll("[data-tune]")) {
      const key = input.dataset.tune,
        stateKey = input.dataset.state,
        group = input.closest('[role="tabpanel"]').id;
      let value = stateKey ? session.state[stateKey] : cfg[key];
      if (["valve", "helium"].includes(key)) value *= 100;
      if (document.activeElement !== input) input.value = Number(value.toFixed(5));
      input.disabled =
        (group !== "panel-view" && locked) ||
        (key === "valve" && scene?.kind === "flexible") ||
        (key === "helium" && session.gas !== "Air");
      if (key === "capacity" && scene?.capacityMax) input.max = scene.capacityMax;
      const progress =
        ((Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100;
      input.style.setProperty("--range-progress", `${Math.max(0, Math.min(100, progress))}%`);
    }
    for (const [key] of definitions.object) {
      const row = dialog.querySelector(`[data-tune-key="${key}"]`);
      row.hidden =
        key === "pulse"
          ? !!scene && scene.axis !== "n"
          : key === "temperatureStep"
            ? !!scene && scene.axis !== "T"
            : key === "pistonStep"
              ? !!scene && scene.kind !== "piston"
              : false;
    }
    dialog
      .querySelectorAll("[data-tune-toggle]")
      .forEach((input) => (input.checked = cfg[input.dataset.tuneToggle]));
    $("pressure-unit").value = cfg.pressureUnit;
    $("apply-environment").textContent =
      active === "environment" ? `Simular ${cfg.duration} segundos` : "Listo, volver al objeto";
    const blocked = locked || invalid.size > 0;
    $("apply-environment").disabled = active === "environment" && blocked;
    $("surprise-environment").disabled = blocked;
    dialog.querySelector(".tuning-footer>div").hidden = active !== "environment";
    const d = derivedQuantities(session.state, session.gas, cfg.helium, cfg.outsideP);
    $("metric-mass").textContent = `${d.massG.toFixed(3)} g`;
    $("metric-density").textContent = `${d.density.toFixed(3)} kg/m³`;
    $("metric-gauge").textContent = `${d.gaugeKPa.toFixed(2)} kPa`;
    $("metric-energy").textContent = `${d.translationalEnergy.toFixed(2)} J`;
    dialog
      .querySelectorAll("[data-weather]")
      .forEach(
        (b) => (b.disabled = locked || (scene?.kind === "flexible" && Number(b.dataset.weather) === 2)),
      );
  }
  for (const input of dialog.querySelectorAll("[data-tune]"))
    input.addEventListener("input", () => {
      const key = input.dataset.tune,
        value = Number(input.value);
      if (
        input.value.trim() === "" ||
        !Number.isFinite(value) ||
        value < Number(input.min) ||
        value > Number(input.max) ||
        input.validity.stepMismatch
      ) {
        invalid.add(key);
        $("error-" + key).textContent = `Usa un valor entre ${input.min} y ${input.max}.`;
        input.setAttribute("aria-invalid", "true");
        sync();
        return;
      }
      invalid.delete(key);
      $("error-" + key).textContent = "";
      for (const sibling of dialog.querySelectorAll(`[data-tune="${key}"]`))
        sibling.removeAttribute("aria-invalid");
      if (input.dataset.state) {
        session.state = { ...session.state, [input.dataset.state]: value };
        if (getScene()?.kind === "flexible")
          session.state = balloonAtPressure(session.state, session.controls.outsideP);
      } else {
        session.controls[key] = ["valve", "helium"].includes(key) ? value / 100 : value;
        if (key === "outsideP" && getScene()?.kind === "flexible")
          session.state = balloonAtPressure(session.state, value);
      }
      onChange(true);
      sync();
    });
  dialog.querySelectorAll("[data-tune-toggle]").forEach((input) =>
    input.addEventListener("change", () => {
      session.controls[input.dataset.tuneToggle] = input.checked;
      onChange(false);
      sync();
    }),
  );
  $("pressure-unit").addEventListener("change", () => {
    session.controls.pressureUnit = $("pressure-unit").value;
    onChange(false);
    sync();
  });
  function applyEnvironment(preset = null) {
    if (isLocked() || invalid.size) return;
    const before = { ...session.state };
    if (preset) session.controls = normalizeControls({ ...session.controls, ...preset.controls });
    const scene = getScene(),
      result = advanceEnvironment(
        before,
        session.controls,
        scene?.kind,
        scene ? { [scene.axis]: scene.range } : {},
      );
    session.state = result.state;
    session.reference = { ...before };
    field.burst = 1;
    onChange(true);
    dialog.close();
    const delta = session.state.T - before.T;
    notify(
      result.limited
        ? "Se alcanzó un límite de esta situación; el valor se detuvo en el borde."
        : `${preset ? preset.name + " · " : ""}${result.elapsed} s simulados · ${delta >= 0 ? "+" : ""}${delta.toFixed(1)} °C`,
    );
  }
  weatherPresets.forEach((preset, index) => {
    const b = document.createElement("button");
    b.className = "weather-card";
    b.dataset.weather = index;
    b.innerHTML = `<span aria-hidden="true">${preset.icon}</span><strong>${preset.name}</strong>`;
    b.addEventListener("click", () => applyEnvironment(preset));
    $("weather-options").append(b);
  });
  $("apply-environment").addEventListener("click", () =>
    active === "environment" ? applyEnvironment() : dialog.close(),
  );
  $("surprise-environment").addEventListener("click", () => {
    const available = weatherPresets.filter((_, i) => getScene()?.kind !== "flexible" || i !== 2);
    applyEnvironment(available[Math.floor(Math.random() * available.length)]);
  });
  // En pantallas anchas el panel no es modal, para ver el efecto en el canvas mientras se ajusta.
  const docked = () => matchMedia("(min-width: 1100px)").matches;
  opener.addEventListener("click", () => {
    if (isLocked()) showTab("view");
    sync();
    if (dialog.open) return dialog.close();
    dialog.classList.toggle("docked", docked());
    if (docked()) {
      dialog.show();
      $("close-tuning").focus();
    } else dialog.showModal();
  });
  opener.setAttribute("aria-controls", "tuning-dialog");
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && dialog.open && !dialog.matches(":modal")) dialog.close();
  });
  dialog.addEventListener("close", () => opener.focus());
  $("close-tuning").addEventListener("click", () => dialog.close());
  $("back-to-object").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
    }
  });
  return {
    sync,
    resetErrors() {
      invalid.clear();
      dialog.querySelectorAll(".tune-error").forEach((el) => (el.textContent = ""));
      dialog.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    },
  };
}
