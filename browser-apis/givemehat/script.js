const textInput = document.getElementById("textInput");
const charCount = document.getElementById("charCount");
const voiceSelect = document.getElementById("voiceSelect");
const rateRange = document.getElementById("rateRange");
const pitchRange = document.getElementById("pitchRange");
const rateValue = document.getElementById("rateValue");
const pitchValue = document.getElementById("pitchValue");
const speakBtn = document.getElementById("speakBtn");
const pauseBtn = document.getElementById("pauseBtn");
const stopBtn = document.getElementById("stopBtn");
const statusPill = document.getElementById("statusPill");
const statusText = document.getElementById("statusText");
const supportNotice = document.getElementById("supportNotice");
const sampleButtons = document.querySelectorAll("[data-sample]");

const hasSpeechSupport =
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  typeof SpeechSynthesisUtterance !== "undefined";

let voices = [];

function setStatus(state, label) {
  statusPill.dataset.state = state;
  statusText.textContent = label;
}

function updateCounts() {
  const value = textInput.value;
  const trimmed = value.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  charCount.textContent = `${value.length} chars · ${words} words`;
}

function updateButtons({ speaking, paused }) {
  pauseBtn.disabled = !speaking;
  stopBtn.disabled = !speaking;
  pauseBtn.textContent = paused ? "Resume" : "Pause";
}

function populateVoices() {
  if (!hasSpeechSupport) {
    return;
  }

  const previous = voiceSelect.value;
  voices = window.speechSynthesis.getVoices();
  voiceSelect.innerHTML = "";

  if (!voices.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Default system voice";
    voiceSelect.appendChild(option);
    return;
  }

  voices.forEach((voice, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${voice.name} (${voice.lang})${voice.default ? " — Default" : ""}`;
    voiceSelect.appendChild(option);
  });

  if (previous && Number(previous) < voices.length) {
    voiceSelect.value = previous;
  } else {
    const defaultIdx = voices.findIndex((voice) => voice.default);
    if (defaultIdx >= 0) {
      voiceSelect.value = String(defaultIdx);
    }
  }
}

function speakText() {
  if (!hasSpeechSupport) {
    return;
  }

  const text = textInput.value.trim();
  if (!text) {
    setStatus("idle", "Enter text first");
    textInput.focus();
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  const selectedIndex = Number(voiceSelect.value);
  if (voices.length && Number.isInteger(selectedIndex) && voices[selectedIndex]) {
    utterance.voice = voices[selectedIndex];
  }

  utterance.rate = Number(rateRange.value);
  utterance.pitch = Number(pitchRange.value);

  utterance.onstart = () => {
    setStatus("speaking", "Speaking");
    updateButtons({ speaking: true, paused: false });
  };

  utterance.onpause = () => {
    setStatus("paused", "Paused");
    updateButtons({ speaking: true, paused: true });
  };

  utterance.onresume = () => {
    setStatus("speaking", "Speaking");
    updateButtons({ speaking: true, paused: false });
  };

  utterance.onend = () => {
    setStatus("idle", "Ready");
    updateButtons({ speaking: false, paused: false });
  };

  utterance.onerror = (event) => {
    if (event.error === "canceled" || event.error === "interrupted") {
      setStatus("idle", "Ready");
    } else {
      setStatus("idle", `Error: ${event.error}`);
    }
    updateButtons({ speaking: false, paused: false });
  };

  window.speechSynthesis.speak(utterance);
}

textInput.addEventListener("input", updateCounts);

rateRange.addEventListener("input", () => {
  rateValue.textContent = `${Number(rateRange.value).toFixed(1)}x`;
});

pitchRange.addEventListener("input", () => {
  pitchValue.textContent = Number(pitchRange.value).toFixed(1);
});

sampleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    textInput.value = button.dataset.sample || "";
    updateCounts();
  });
});

speakBtn.addEventListener("click", speakText);

pauseBtn.addEventListener("click", () => {
  if (!hasSpeechSupport) {
    return;
  }
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
  } else if (window.speechSynthesis.speaking) {
    window.speechSynthesis.pause();
  }
});

stopBtn.addEventListener("click", () => {
  if (!hasSpeechSupport) {
    return;
  }
  window.speechSynthesis.cancel();
  setStatus("idle", "Ready");
  updateButtons({ speaking: false, paused: false });
});

if (hasSpeechSupport) {
  populateVoices();
  if ("onvoiceschanged" in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = populateVoices;
  }
} else {
  speakBtn.disabled = true;
  supportNotice.hidden = false;
  supportNotice.textContent = "Web Speech API (speechSynthesis) is not supported in this browser.";
  setStatus("idle", "Unsupported");
}

updateCounts();
updateButtons({ speaking: false, paused: false });
