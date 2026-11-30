let selectSerial = 0;
export function enhanceSelects(root = document) {
  for (const native of root.querySelectorAll("select:not([data-themed])")) {
    native.dataset.themed = "true";
    const labelElement = native.labels?.[0],
      label =
        labelElement?.querySelector("span")?.textContent.trim() ||
        labelElement?.textContent.trim() ||
        native.getAttribute("aria-label") ||
        "Opciones";
    const wrapper = document.createElement("div");
    wrapper.className = "themed-select";
    native.before(wrapper);
    wrapper.append(native);
    native.classList.add("native-select");
    native.tabIndex = -1;
    native.setAttribute("aria-hidden", "true");
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "select-trigger";
    trigger.id = `select-trigger-${++selectSerial}`;
    trigger.setAttribute("role", "combobox");
    trigger.setAttribute("aria-label", label);
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    wrapper.append(trigger);
    const list = document.createElement("div");
    list.className = "select-menu";
    list.id = `select-menu-${selectSerial}`;
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", label);
    list.setAttribute("popover", "auto");
    (native.closest("dialog") || document.body).append(list);
    trigger.setAttribute("aria-controls", list.id);
    let open = false,
      buttons = [];
    function sync() {
      trigger.replaceChildren();
      const text = document.createElement("span");
      text.textContent = native.selectedOptions[0]?.textContent || "Elegir";
      trigger.append(text);
      const chevron = document.createElement("span");
      // SVG en lugar de un carácter: el glifo ⌄ queda bajo y descentrado según la fuente.
      chevron.innerHTML =
        '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      chevron.className = "select-chevron";
      trigger.append(chevron);
      trigger.disabled = native.disabled;
      list.replaceChildren();
      buttons = [];
      [...native.options].forEach((option, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "select-option";
        button.setAttribute("role", "option");
        button.setAttribute("aria-selected", String(option.selected));
        button.tabIndex = -1;
        button.disabled = option.disabled;
        const text = document.createElement("span");
        text.textContent = option.textContent;
        const check = document.createElement("span");
        check.textContent = option.selected ? "✓" : "";
        check.setAttribute("aria-hidden", "true");
        button.append(text, check);
        button.addEventListener("click", () => {
          native.value = option.value;
          native.dispatchEvent(new Event("change", { bubbles: true }));
          close(true);
        });
        list.append(button);
        buttons[index] = button;
      });
    }
    function close(focus = false) {
      if (open) list.hidePopover();
      open = false;
      trigger.setAttribute("aria-expanded", "false");
      if (focus) trigger.focus();
    }
    function show() {
      if (native.disabled) return;
      if (open) {
        buttons[native.selectedIndex]?.focus();
        return;
      }
      sync();
      list.showPopover();
      open = true;
      trigger.setAttribute("aria-expanded", "true");
      const r = trigger.getBoundingClientRect(),
        width = Math.min(Math.max(r.width, 190), innerWidth - 24),
        height = Math.min(list.scrollHeight, 310);
      list.style.width = `${width}px`;
      list.style.left = `${Math.max(12, Math.min(r.left, innerWidth - width - 12))}px`;
      const below = innerHeight - r.bottom - 12;
      list.style.top = `${below >= Math.min(height, 160) ? r.bottom + 7 : Math.max(12, r.top - height - 7)}px`;
      list.style.maxHeight = `${Math.max(100, Math.min(310, below >= Math.min(height, 160) ? below : r.top - 20))}px`;
      buttons[native.selectedIndex]?.focus();
    }
    trigger.addEventListener("click", () => (open ? close(true) : show()));
    trigger.addEventListener("keydown", (ev) => {
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(ev.key)) {
        ev.preventDefault();
        show();
        if (ev.key === "Home") buttons[0]?.focus();
        if (ev.key === "End") buttons.at(-1)?.focus();
      }
    });
    labelElement?.addEventListener("click", (ev) => {
      if (!wrapper.contains(ev.target)) {
        ev.preventDefault();
        show();
      }
    });
    window.addEventListener("resize", () => close());
    window.addEventListener(
      "scroll",
      (ev) => {
        if (open && !list.contains(ev.target)) close();
      },
      true,
    );
    list.addEventListener("keydown", (ev) => {
      const index = buttons.indexOf(document.activeElement);
      if (ev.key === "Escape") {
        ev.preventDefault();
        close(true);
      }
      if (ev.key === "Tab") close(true);
      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(ev.key)) {
        ev.preventDefault();
        let target =
          ev.key === "Home"
            ? 0
            : ev.key === "End"
              ? buttons.length - 1
              : (index + (ev.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
        for (let tries = 0; tries < buttons.length && buttons[target]?.disabled; tries++)
          target = (target + 1) % buttons.length;
        buttons[target]?.focus();
      }
    });
    list.addEventListener("toggle", () => {
      open = list.matches(":popover-open");
      trigger.setAttribute("aria-expanded", String(open));
    });
    native.addEventListener("change", sync);
    new MutationObserver(sync).observe(native, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "selected"],
    });
    sync();
  }
}
