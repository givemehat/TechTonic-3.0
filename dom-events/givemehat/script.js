const activeKeycap = document.getElementById("activeKeycap");
const keyDisplay = document.getElementById("keyDisplay");
const codeDisplay = document.getElementById("codeDisplay");
const metaKey = document.getElementById("metaKey");
const metaCode = document.getElementById("metaCode");
const metaLocation = document.getElementById("metaLocation");
const metaRepeat = document.getElementById("metaRepeat");
const historyStrip = document.getElementById("historyStrip");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const modifierPills = document.querySelectorAll(".mod-pill");

const MAX_HISTORY = 5;
const LOCATION_NAMES = {
  0: "0 (Standard)",
  1: "1 (Left)",
  2: "2 (Right)",
  3: "3 (Numpad)",
};

let history = [];

function formatKeyLabel(key) {
  if (key === " ") {
    return "Space";
  }
  if (!key) {
    return "Unidentified";
  }
  return key;
}

function syncModifiers(event) {
  modifierPills.forEach((pill) => {
    const mod = pill.dataset.mod;
    const isActive = Boolean(event && typeof event.getModifierState === "function" && event.getModifierState(mod));
    pill.classList.toggle("is-active", isActive);
  });
}

function renderHistory() {
  historyStrip.innerHTML = "";
  if (!history.length) {
    const empty = document.createElement("li");
    empty.className = "history-empty";
    empty.textContent = "No keys recorded yet.";
    historyStrip.appendChild(empty);
    return;
  }

  history.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "history-item";

    const keySpan = document.createElement("span");
    keySpan.className = "history-key";
    keySpan.textContent = entry.key;

    const codeSpan = document.createElement("span");
    codeSpan.className = "history-code";
    codeSpan.textContent = entry.code;

    item.appendChild(keySpan);
    item.appendChild(codeSpan);
    historyStrip.appendChild(item);
  });
}

window.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key.startsWith("Arrow")) {
    event.preventDefault();
  }

  const keyLabel = formatKeyLabel(event.key);
  const codeLabel = event.code || "Unidentified";

  activeKeycap.classList.add("is-pressed");
  keyDisplay.textContent = keyLabel;
  codeDisplay.textContent = codeLabel;
  metaKey.textContent = event.key === " " ? '" " (Space)' : keyLabel;
  metaCode.textContent = codeLabel;
  metaLocation.textContent = LOCATION_NAMES[event.location] || String(event.location);
  metaRepeat.textContent = String(Boolean(event.repeat));

  syncModifiers(event);

  if (!event.repeat) {
    history.unshift({ key: keyLabel, code: codeLabel });
    if (history.length > MAX_HISTORY) {
      history = history.slice(0, MAX_HISTORY);
    }
    renderHistory();
  }
});

window.addEventListener("keyup", (event) => {
  activeKeycap.classList.remove("is-pressed");
  syncModifiers(event);
});

window.addEventListener("blur", () => {
  activeKeycap.classList.remove("is-pressed");
  syncModifiers(null);
});

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  renderHistory();
});

renderHistory();
