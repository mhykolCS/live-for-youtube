// Custom accessible dropdown component with fixed portal menu, viewport flipping,
// keyboard navigation, and type-ahead search.

const SVG_NS = "http://www.w3.org/2000/svg";
const MENU_GAP = 6;
const VIEWPORT_PAD = 8;
const MAX_MENU_HEIGHT = 316;
const TYPEAHEAD_RESET_MS = 650;

const optionsById = new Map();

let menuEl = null;
let mainContentEl = null;
let settingsDrawerEl = null;
let settingsBackdropEl = null;
let onOpenCallback = null;
let onCloseCallback = null;

let openId = "";
let openTrigger = null;
let openOptions = [];
let highlightedIndex = -1;
let typeaheadBuffer = "";
let typeaheadTimer = null;
let lastPointerX = -1;
let lastPointerY = -1;
let suppressBackdropClickUntil = 0;
let suppressKeyboardClickUntil = 0;
let initialized = false;

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createCheckSvg() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", "M3.5 8.5 6.5 11.5 12.5 4.75");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.9");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  svg.appendChild(path);
  return svg;
}

function getTriggerLabelText(trigger) {
  if (!trigger) return "";
  const labelEl = trigger.labels?.[0] || trigger.closest("label");
  if (!labelEl) return "";
  if (labelEl.contains(trigger)) {
    const firstSpan = labelEl.querySelector(":scope > span");
    if (firstSpan) return firstSpan.textContent.trim();
  }
  return labelEl.textContent.trim();
}

function clearTypeahead() {
  typeaheadBuffer = "";
  if (typeaheadTimer) {
    clearTimeout(typeaheadTimer);
    typeaheadTimer = null;
  }
}

export function renderCustomSelect({ id, value, options = [], className = "", attrs = {} }) {
  const normalized = options.map((opt) => ({
    value: String(opt?.value ?? ""),
    label: String(opt?.label ?? "")
  }));
  optionsById.set(id, normalized);

  const targetValue = String(value ?? "");
  const selected = normalized.find((opt) => opt.value === targetValue) || normalized[0] || {
    value: targetValue,
    label: ""
  };

  const extraAttrs = Object.entries(attrs)
    .filter(([, val]) => val !== undefined && val !== null && val !== false)
    .map(([key, val]) => (val === true ? escapeHtml(key) : `${escapeHtml(key)}="${escapeHtml(val)}"`))
    .join(" ");

  const classes = ["custom-select-trigger"];
  if (className) classes.push(className);

  return `
    <button
      type="button"
      id="${escapeHtml(id)}"
      class="${escapeHtml(classes.join(" "))}"
      value="${escapeHtml(selected.value)}"
      data-custom-select="true"
      data-value="${escapeHtml(selected.value)}"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded="false"
      ${extraAttrs}
    >
      <span class="custom-select-label">${escapeHtml(selected.label)}</span>
      <svg class="custom-select-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M4 6.25 8 10.25 12 6.25" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>`;
}

export function updateCustomSelectOptionLabel(id, optionValue, nextLabel) {
  const targetValue = String(optionValue ?? "");
  const labelText = String(nextLabel ?? "");
  const options = optionsById.get(id);
  if (options) {
    const match = options.find((opt) => opt.value === targetValue);
    if (match && match.label !== labelText) {
      match.label = labelText;
    }
  }

  const trigger = document.getElementById(id);
  if (trigger && trigger.matches("[data-custom-select]") && trigger.value === targetValue) {
    const labelEl = trigger.querySelector(".custom-select-label");
    if (labelEl && labelEl.textContent !== labelText) {
      labelEl.textContent = labelText;
    }
  }

  if (openId === id && menuEl) {
    for (const item of menuEl.querySelectorAll(".custom-select-option")) {
      if (item.dataset.optionValue === targetValue) {
        const textEl = item.querySelector(".custom-select-option-label");
        if (textEl && textEl.textContent !== labelText) {
          textEl.textContent = labelText;
        }
        break;
      }
    }
  }
}

export function isCustomSelectOpen() {
  return Boolean(openId && openTrigger);
}

export function isCustomSelectOpenIn(containerEl) {
  return Boolean(openTrigger && containerEl && containerEl.contains(openTrigger));
}

export function consumeSuppressedBackdropClick() {
  if (Date.now() <= suppressBackdropClickUntil) {
    suppressBackdropClickUntil = 0;
    return true;
  }
  suppressBackdropClickUntil = 0;
  return false;
}

function getOptionElements() {
  if (!menuEl) return [];
  return Array.from(menuEl.querySelectorAll(".custom-select-option"));
}

function setHighlight(nextIndex, { scroll = false } = {}) {
  if (!menuEl || !openTrigger || openOptions.length === 0) return;
  const clamped = Math.max(0, Math.min(openOptions.length - 1, nextIndex));
  highlightedIndex = clamped;

  const items = getOptionElements();
  let activeEl = null;
  for (let i = 0; i < items.length; i++) {
    const isCurrent = i === clamped;
    items[i].classList.toggle("is-highlighted", isCurrent);
    if (isCurrent) activeEl = items[i];
  }

  if (activeEl) {
    openTrigger.setAttribute("aria-activedescendant", activeEl.id);
    if (scroll) {
      scrollOptionIntoView(activeEl, { center: false });
    }
  }
}

function scrollOptionIntoView(optEl, { center = false } = {}) {
  if (!menuEl || !optEl) return;
  const menuHeight = menuEl.clientHeight;
  if (menuEl.scrollHeight <= menuHeight + 1) return;

  const optTop = optEl.offsetTop;
  const optHeight = optEl.offsetHeight;
  const optBottom = optTop + optHeight;

  if (center) {
    const targetTop = optTop - Math.floor((menuHeight - optHeight) / 2);
    menuEl.scrollTop = Math.max(0, Math.min(targetTop, menuEl.scrollHeight - menuHeight));
    return;
  }

  const padding = 5;
  if (optTop - padding < menuEl.scrollTop) {
    menuEl.scrollTop = Math.max(0, optTop - padding);
  } else if (optBottom + padding > menuEl.scrollTop + menuHeight) {
    menuEl.scrollTop = Math.min(menuEl.scrollHeight - menuHeight, optBottom + padding - menuHeight);
  }
}

function positionMenu(trigger) {
  if (!menuEl || !trigger) return;
  const rect = trigger.getBoundingClientRect();
  const minW = Math.max(120, Math.round(rect.width));

  menuEl.classList.remove("is-above");
  menuEl.style.visibility = "hidden";
  menuEl.style.left = "0px";
  menuEl.style.top = "0px";
  menuEl.style.minWidth = `${minW}px`;
  menuEl.style.maxHeight = `${MAX_MENU_HEIGHT}px`;
  menuEl.classList.remove("hidden");

  const naturalH = menuEl.scrollHeight + 2;
  const spaceBelow = window.innerHeight - rect.bottom - MENU_GAP - VIEWPORT_PAD;
  const spaceAbove = rect.top - MENU_GAP - VIEWPORT_PAD;
  const openAbove = spaceBelow < Math.min(naturalH, 196) && spaceAbove > spaceBelow;
  const availH = openAbove ? spaceAbove : spaceBelow;
  const clampedMaxH = Math.max(112, Math.min(MAX_MENU_HEIGHT, Math.floor(availH)));

  menuEl.style.maxHeight = `${clampedMaxH}px`;

  const menuW = menuEl.offsetWidth;
  const menuH = menuEl.offsetHeight;

  const preferRightAlign =
    Boolean(settingsDrawerEl && settingsDrawerEl.contains(trigger)) ||
    rect.left + menuW > window.innerWidth - VIEWPORT_PAD;

  let left = preferRightAlign ? rect.right - menuW : rect.left;
  left = Math.max(VIEWPORT_PAD, Math.min(left, window.innerWidth - menuW - VIEWPORT_PAD));

  let top = openAbove ? rect.top - menuH - MENU_GAP : rect.bottom + MENU_GAP;
  top = Math.max(VIEWPORT_PAD, Math.min(top, window.innerHeight - menuH - VIEWPORT_PAD));

  menuEl.style.left = `${Math.round(left)}px`;
  menuEl.style.top = `${Math.round(top)}px`;
  menuEl.classList.toggle("is-above", openAbove);
  menuEl.style.visibility = "";
}

export function closeCustomSelect({ restoreFocus = false, silent = false } = {}) {
  if (!openTrigger && (!menuEl || menuEl.classList.contains("hidden"))) return;

  const prevTrigger = openTrigger;
  clearTypeahead();

  if (prevTrigger) {
    prevTrigger.classList.remove("is-open");
    prevTrigger.setAttribute("aria-expanded", "false");
    prevTrigger.removeAttribute("aria-activedescendant");
    prevTrigger.removeAttribute("aria-controls");
  }

  openId = "";
  openTrigger = null;
  openOptions = [];
  highlightedIndex = -1;
  lastPointerX = -1;
  lastPointerY = -1;

  if (menuEl) {
    menuEl.classList.add("hidden");
    menuEl.classList.remove("is-above", "is-compact");
    menuEl.removeAttribute("aria-label");
    menuEl.style.left = "";
    menuEl.style.top = "";
    menuEl.style.minWidth = "";
    menuEl.style.maxHeight = "";
    menuEl.style.visibility = "";
    menuEl.replaceChildren();
  }

  if (restoreFocus && prevTrigger && prevTrigger.isConnected) {
    prevTrigger.focus({ preventScroll: true });
  }

  if (!silent) {
    onCloseCallback?.();
  }
}

export function openCustomSelect(trigger) {
  if (!menuEl || !trigger || !trigger.isConnected) return;
  const id = trigger.id;
  if (!id) return;

  if (openTrigger === trigger && !menuEl.classList.contains("hidden")) {
    closeCustomSelect({ restoreFocus: true });
    return;
  }

  const options = optionsById.get(id);
  if (!options || options.length === 0) return;

  closeCustomSelect({ restoreFocus: false, silent: true });
  onOpenCallback?.();

  const currentValue = String(trigger.value ?? trigger.dataset.value ?? "");
  const fragment = document.createDocumentFragment();
  let selectedIdx = 0;

  for (let i = 0; i < options.length; i++) {
    const opt = options[i];
    const isSelected = opt.value === currentValue;
    if (isSelected) selectedIdx = i;

    const item = document.createElement("div");
    item.id = `customSelectOpt-${i}`;
    item.className = isSelected ? "custom-select-option is-selected" : "custom-select-option";
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", isSelected ? "true" : "false");
    item.dataset.optionIndex = String(i);
    item.dataset.optionValue = opt.value;

    const labelSpan = document.createElement("span");
    labelSpan.className = "custom-select-option-label";
    labelSpan.textContent = opt.label;

    const checkSpan = document.createElement("span");
    checkSpan.className = "custom-select-check";
    checkSpan.setAttribute("aria-hidden", "true");
    checkSpan.appendChild(createCheckSvg());

    item.appendChild(labelSpan);
    item.appendChild(checkSpan);
    fragment.appendChild(item);
  }

  menuEl.replaceChildren(fragment);
  menuEl.classList.toggle("is-compact", trigger.classList.contains("settings-select"));

  const accessibleLabel = getTriggerLabelText(trigger);
  if (accessibleLabel) {
    menuEl.setAttribute("aria-label", accessibleLabel);
  } else {
    menuEl.removeAttribute("aria-label");
  }

  openId = id;
  openTrigger = trigger;
  openOptions = options;
  lastPointerX = -1;
  lastPointerY = -1;

  trigger.classList.add("is-open");
  trigger.setAttribute("aria-expanded", "true");
  if (menuEl.id) {
    trigger.setAttribute("aria-controls", menuEl.id);
  }

  positionMenu(trigger);
  setHighlight(selectedIdx, { scroll: false });

  const selectedEl = menuEl.querySelector(`[data-option-index="${selectedIdx}"]`);
  if (selectedEl) {
    scrollOptionIntoView(selectedEl, { center: true });
  }
}

function commitIndex(index, { restoreFocus = true } = {}) {
  if (!openTrigger || index < 0 || index >= openOptions.length) {
    closeCustomSelect({ restoreFocus });
    return;
  }

  const trigger = openTrigger;
  const chosen = openOptions[index];
  const prevValue = String(trigger.value ?? trigger.dataset.value ?? "");

  trigger.value = chosen.value;
  trigger.dataset.value = chosen.value;
  const labelEl = trigger.querySelector(".custom-select-label");
  if (labelEl) {
    labelEl.textContent = chosen.label;
  }

  closeCustomSelect({ restoreFocus });

  if (chosen.value !== prevValue) {
    trigger.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

function handleTypeahead(char) {
  if (!openOptions.length) return;
  const normalizedChar = char.toLowerCase();
  if (typeaheadTimer) clearTimeout(typeaheadTimer);

  const repeatedSameChar =
    typeaheadBuffer.length === 1 && typeaheadBuffer === normalizedChar;
  const query = repeatedSameChar ? normalizedChar : typeaheadBuffer + normalizedChar;
  typeaheadBuffer = repeatedSameChar ? normalizedChar : query;

  typeaheadTimer = setTimeout(() => {
    typeaheadBuffer = "";
    typeaheadTimer = null;
  }, TYPEAHEAD_RESET_MS);

  const startIdx = repeatedSameChar
    ? (highlightedIndex + 1) % openOptions.length
    : Math.max(0, highlightedIndex);

  for (let offset = 0; offset < openOptions.length; offset++) {
    const idx = (startIdx + offset) % openOptions.length;
    const label = openOptions[idx].label.trim().toLowerCase();
    if (label.startsWith(query)) {
      setHighlight(idx, { scroll: true });
      return;
    }
  }

  if (query.length > 1) {
    for (let offset = 0; offset < openOptions.length; offset++) {
      const idx = (highlightedIndex + 1 + offset) % openOptions.length;
      const label = openOptions[idx].label.trim().toLowerCase();
      if (label.startsWith(normalizedChar)) {
        typeaheadBuffer = normalizedChar;
        setHighlight(idx, { scroll: true });
        return;
      }
    }
  }
}

export function handleCustomSelectKeydown(e) {
  if (openTrigger) {
    if (e.key === "Escape") {
      e.preventDefault();
      closeCustomSelect({ restoreFocus: true });
      return true;
    }
    if (e.key === "Tab") {
      closeCustomSelect({ restoreFocus: false });
      return false;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight(highlightedIndex + 1, { scroll: true });
      return true;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (e.altKey) {
        closeCustomSelect({ restoreFocus: true });
      } else {
        setHighlight(highlightedIndex - 1, { scroll: true });
      }
      return true;
    }
    if (e.key === "Home") {
      e.preventDefault();
      setHighlight(0, { scroll: true });
      return true;
    }
    if (e.key === "End") {
      e.preventDefault();
      setHighlight(openOptions.length - 1, { scroll: true });
      return true;
    }
    if (e.key === "PageDown") {
      e.preventDefault();
      setHighlight(highlightedIndex + 6, { scroll: true });
      return true;
    }
    if (e.key === "PageUp") {
      e.preventDefault();
      setHighlight(highlightedIndex - 6, { scroll: true });
      return true;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      suppressKeyboardClickUntil = Date.now() + 250;
      if (highlightedIndex >= 0) {
        commitIndex(highlightedIndex, { restoreFocus: true });
      } else {
        closeCustomSelect({ restoreFocus: true });
      }
      return true;
    }
    if (e.key === " ") {
      e.preventDefault();
      if (typeaheadBuffer) {
        handleTypeahead(" ");
      } else {
        suppressKeyboardClickUntil = Date.now() + 250;
        if (highlightedIndex >= 0) {
          commitIndex(highlightedIndex, { restoreFocus: true });
        } else {
          closeCustomSelect({ restoreFocus: true });
        }
      }
      return true;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      handleTypeahead(e.key);
      return true;
    }
    return false;
  }

  const active = document.activeElement;
  if (active && active.matches?.("[data-custom-select]")) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      openCustomSelect(active);
      return true;
    }
  }

  return false;
}

export function initCustomSelects(config) {
  menuEl = config.menuEl || null;
  mainContentEl = config.mainContentEl || null;
  settingsDrawerEl = config.settingsDrawerEl || null;
  settingsBackdropEl = config.settingsBackdropEl || null;
  onOpenCallback = config.onOpen || null;
  onCloseCallback = config.onClose || null;

  if (initialized || !menuEl) return;
  initialized = true;

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-custom-select]");
    if (!trigger) return;
    if (e.detail === 0 && Date.now() <= suppressKeyboardClickUntil) {
      suppressKeyboardClickUntil = 0;
      e.preventDefault();
      return;
    }
    e.preventDefault();
    openCustomSelect(trigger);
  });

  document.addEventListener("keyup", (e) => {
    if ((e.key === "Enter" || e.key === " ") && suppressKeyboardClickUntil > 0) {
      setTimeout(() => {
        suppressKeyboardClickUntil = 0;
      }, 0);
    }
  });

  document.addEventListener("pointerdown", (e) => {
    if (!openTrigger) return;
    if (menuEl.contains(e.target)) return;

    const targetTrigger = e.target.closest("[data-custom-select]");
    const labelControl = e.target.closest("label")?.control;
    const associatedTrigger =
      targetTrigger ||
      (labelControl && labelControl.matches?.("[data-custom-select]") ? labelControl : null);

    if (associatedTrigger) {
      return;
    }

    if (settingsBackdropEl && e.target === settingsBackdropEl) {
      suppressBackdropClickUntil = Date.now() + 450;
    }

    closeCustomSelect({ restoreFocus: false });
  });

  menuEl.addEventListener("mousedown", (e) => {
    if (e.target.closest(".custom-select-option")) {
      e.preventDefault();
    }
  });

  menuEl.addEventListener("click", (e) => {
    const optEl = e.target.closest(".custom-select-option");
    if (!optEl) return;
    const idx = Number(optEl.dataset.optionIndex);
    if (Number.isInteger(idx) && idx >= 0) {
      commitIndex(idx, { restoreFocus: true });
    }
  });

  menuEl.addEventListener("pointermove", (e) => {
    if (!openTrigger) return;
    if (e.clientX === lastPointerX && e.clientY === lastPointerY) return;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    const optEl = e.target.closest(".custom-select-option");
    if (!optEl) return;
    const idx = Number(optEl.dataset.optionIndex);
    if (Number.isInteger(idx) && idx >= 0 && idx !== highlightedIndex) {
      setHighlight(idx, { scroll: false });
    }
  });

  if (mainContentEl) {
    mainContentEl.addEventListener(
      "scroll",
      () => {
        if (isCustomSelectOpenIn(mainContentEl)) {
          closeCustomSelect({ restoreFocus: false });
        }
      },
      { passive: true, capture: true }
    );
  }

  if (settingsDrawerEl) {
    settingsDrawerEl.addEventListener(
      "scroll",
      () => {
        if (isCustomSelectOpenIn(settingsDrawerEl)) {
          closeCustomSelect({ restoreFocus: false });
        }
      },
      { passive: true, capture: true }
    );
  }

  window.addEventListener("resize", () => {
    if (openTrigger) {
      closeCustomSelect({ restoreFocus: false });
    }
  });
}
