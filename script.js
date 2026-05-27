// Personaliza aqui si quieres cambiar nombres, frases o la clave final.
const dossier = {
  recipient: "Ashanty",
  nickname: "Princess",
  passcode: "mi niña",
  pulseClues: [
    "No llegaste a decorar mis dias: llegaste a cambiarles el sentido.",
    "Tu carino y tu paciencia hacen mas ligero hasta lo que antes pesaba demasiado.",
    "Hay una calma que solo aparece de verdad cuando estas conmigo."
  ],
  coordinates: [
    {
      title: "Cuando el dia pesa",
      preview: "La evidencia muestra un cambio de gravedad.",
      message: "No importa como venga el dia: sigues siendo la persona que elegiria. Contigo lo dificil no desaparece, pero deja de sentirse imposible."
    },
    {
      title: "Cuando sonries",
      preview: "Se detecta calma instantanea y perdida total de defensas.",
      message: "Tu sonrisa me desarma y me acomoda al mismo tiempo. Hay algo en ti que convierte un instante normal en uno que quiero guardar de verdad."
    },
    {
      title: "Cuando pienso en nosotros",
      preview: "Aparecen planes, recuerdos y ganas de seguir.",
      message: "Lo que mas me gusta de nosotros es que no te quiero solo para un momento bonito. Te quiero para seguir construyendo vida y recuerdos contigo."
    }
  ],
  finalLines: [
    "esto es solo un detallito para demostrarte mi amor por ti y que va creciendo dia tras dia, te adoro amor de mi vida gracias por ser paciente y no rendirte. te amo."
  ]
};

const state = {
  pulseIndex: 0,
  selectedCoordinateIndex: null,
  completed: new Set()
};

const bindings = document.querySelectorAll("[data-bind]");
const startMissionButton = document.getElementById("startMission");
const missionBoard = document.getElementById("missionBoard");
const progressFill = document.getElementById("progressFill");
const progressCopy = document.getElementById("progressCopy");
const moduleCards = document.querySelectorAll(".module");
const pulseButton = document.getElementById("pulseButton");
const pulseOutput = document.getElementById("pulseOutput");
const choiceGrid = document.getElementById("choiceGrid");
const choiceResult = document.getElementById("choiceResult");
const codeForm = document.getElementById("codeForm");
const codeInput = document.getElementById("codeInput");
const codeHint = document.getElementById("codeHint");
const finalPanel = document.getElementById("finalPanel");
const finalIntro = document.getElementById("finalIntro");
const openFinaleButton = document.getElementById("openFinale");
const finalOverlay = document.getElementById("finalOverlay");
const closeOverlayButton = document.getElementById("closeOverlay");
const finalLines = document.getElementById("finalLines");
let audioContext;

function bindProfile() {
  bindings.forEach((node) => {
    const key = node.dataset.bind;
    if (key in dossier) {
      node.textContent = dossier[key];
    }
  });
}

function updateProgress() {
  const totalModules = 3;
  const solved = state.completed.size;
  const progress = (solved / totalModules) * 100;

  progressFill.style.width = `${progress}%`;
  progressCopy.textContent = `${solved} de ${totalModules} modulos resueltos.`;

  if (solved === totalModules) {
    finalPanel.classList.remove("locked");
    finalIntro.textContent = "La sorpresita ya esta lista. Tu ramo final te esta esperando.";
    openFinaleButton.disabled = false;
  }
}

function getHarmonyNotes(variant) {
  const notesByVariant = {
    start: [392.0, 493.88, 587.33],
    pulse: [440.0, 554.37, 659.25],
    choice: [493.88, 622.25, 739.99],
    unlock: [523.25, 659.25, 783.99]
  };

  return notesByVariant[variant] || notesByVariant.choice;
}

async function playSelectionHarmony(variant = "choice") {
  const AudioCtor = window.AudioContext || window.webkitAudioContext;

  if (!AudioCtor) {
    return;
  }

  if (!audioContext) {
    audioContext = new AudioCtor();
  }

  if (audioContext.state === "suspended") {
    try {
      await audioContext.resume();
    } catch {
      return;
    }
  }

  const now = audioContext.currentTime;
  const masterGain = audioContext.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.028, now + 0.03);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
  masterGain.connect(audioContext.destination);

  getHarmonyNotes(variant).forEach((frequency, index, notes) => {
    const noteStart = now + (index * 0.045);
    const oscillator = audioContext.createOscillator();
    const filter = audioContext.createBiquadFilter();
    const noteGain = audioContext.createGain();

    oscillator.type = index === 0 ? "sine" : "triangle";
    oscillator.frequency.setValueAtTime(frequency, noteStart);
    oscillator.detune.setValueAtTime(index * 3, noteStart);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1800 + (index * 220), noteStart);

    noteGain.gain.setValueAtTime(0.0001, noteStart);
    noteGain.gain.exponentialRampToValueAtTime(0.16, noteStart + 0.04);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.26);

    oscillator.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(masterGain);

    oscillator.onended = () => {
      oscillator.disconnect();
      filter.disconnect();
      noteGain.disconnect();

      if (index === notes.length - 1) {
        masterGain.disconnect();
      }
    };

    oscillator.start(noteStart);
    oscillator.stop(noteStart + 0.28);
  });
}

function completeModule(moduleName) {
  if (!state.completed.has(moduleName)) {
    state.completed.add(moduleName);
    const moduleCard = document.querySelector(`[data-module="${moduleName}"]`);

    if (moduleCard) {
      moduleCard.classList.add("is-complete");
      const statusNode = moduleCard.querySelector(".module-status");

      if (statusNode) {
        statusNode.textContent = "Completado";
      }
    }

    updateProgress();
  }
}

function addPulseClue() {
  if (state.pulseIndex >= dossier.pulseClues.length) {
    return;
  }

  const clue = document.createElement("div");
  clue.className = "output-chip";
  clue.textContent = dossier.pulseClues[state.pulseIndex];
  pulseOutput.appendChild(clue);

  state.pulseIndex += 1;

  if (state.pulseIndex === dossier.pulseClues.length) {
    pulseButton.disabled = true;
    pulseButton.textContent = "❤";
    completeModule("pulse");
  }
}

function updateChoiceResult(coordinate) {
  choiceResult.innerHTML = "";

  if (!coordinate) {
    choiceResult.textContent = "Elige un cuadrito para continuar.";
    choiceResult.classList.remove("is-selected");
    return;
  }

  choiceResult.textContent = coordinate.message;
  choiceResult.classList.add("is-selected");
}

function selectCoordinate(index, options = {}) {
  const { playTone = true } = options;
  const buttons = choiceGrid.querySelectorAll(".choice-button");

  state.selectedCoordinateIndex = index;
  choiceGrid.classList.add("has-selection");

  buttons.forEach((button, buttonIndex) => {
    const isSelected = buttonIndex === index;
    button.classList.toggle("active", isSelected);
    button.classList.toggle("is-hidden", !isSelected);
    button.setAttribute("aria-pressed", isSelected ? "true" : "false");
  });

  updateChoiceResult(dossier.coordinates[index]);
  completeModule("coordinates");

  if (playTone) {
    playSelectionHarmony("choice");
  }
}

function buildCoordinateButtons() {
  dossier.coordinates.forEach((coordinate, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "choice-button";
    button.setAttribute("aria-pressed", "false");
    button.innerHTML = `${coordinate.title}<span>${coordinate.preview}</span>`;

    button.addEventListener("click", () => {
      selectCoordinate(index);
    });

    choiceGrid.appendChild(button);
  });
}

function normalizeText(value) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function buildFinalLines() {
  finalLines.innerHTML = "";

  dossier.finalLines.forEach((line, index) => {
    const paragraph = document.createElement("p");
    paragraph.className = "final-line";
    paragraph.textContent = line;
    finalLines.appendChild(paragraph);

    window.setTimeout(() => {
      paragraph.classList.add("reveal");
    }, 120 * index);
  });
}

function openFinalOverlay(options = {}) {
  const { playTone = false } = options;
  buildFinalLines();
  finalOverlay.classList.remove("hidden");

  if (playTone) {
    playSelectionHarmony("unlock");
  }
}

function enablePreviewMode() {
  const previewHash = window.location.hash;

  if (previewHash !== "#preview-final" && previewHash !== "#preview-choice") {
    return;
  }

  missionBoard.classList.remove("hidden");
  startMissionButton.disabled = true;
  startMissionButton.textContent = "Cajita abierta";
  pulseButton.disabled = true;
  pulseButton.textContent = "❤";
  pulseOutput.innerHTML = "";

  dossier.pulseClues.forEach((line) => {
    const clue = document.createElement("div");
    clue.className = "output-chip";
    clue.textContent = line;
    pulseOutput.appendChild(clue);
  });

  completeModule("pulse");
  selectCoordinate(1, { playTone: false });

  if (previewHash === "#preview-choice") {
    codeHint.textContent = "Vista previa del modulo de cuadritos.";
    return;
  }

  completeModule("code");
  codeHint.textContent = "Vista previa activa.";
  codeHint.classList.add("is-success");
  codeInput.disabled = true;
  codeForm.querySelector("button").disabled = true;
  openFinalOverlay();
}

startMissionButton.addEventListener("click", () => {
  playSelectionHarmony("start");
  missionBoard.classList.remove("hidden");
  startMissionButton.disabled = true;
  startMissionButton.textContent = "Cajita abierta";
  missionBoard.scrollIntoView({ behavior: "smooth", block: "start" });
});

pulseButton.addEventListener("click", () => {
  playSelectionHarmony("pulse");
  addPulseClue();
});

codeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (normalizeText(codeInput.value) === normalizeText(dossier.passcode)) {
    playSelectionHarmony("unlock");
    codeHint.textContent = "Clave correcta. Ya puedes abrir la sorpresita final.";
    codeHint.classList.add("is-success");
    codeInput.disabled = true;
    codeForm.querySelector("button").disabled = true;
    completeModule("code");
  } else {
    codeHint.textContent = 'Esa no es. Prueba escribiendo "mi niña".';
    codeHint.classList.remove("is-success");
  }
});

openFinaleButton.addEventListener("click", () => {
  openFinalOverlay({ playTone: true });
});

closeOverlayButton.addEventListener("click", () => {
  finalOverlay.classList.add("hidden");
});

finalOverlay.addEventListener("click", (event) => {
  if (event.target === finalOverlay) {
    finalOverlay.classList.add("hidden");
  }
});

moduleCards.forEach((card) => {
  const statusNode = card.querySelector(".module-status");

  if (statusNode) {
    statusNode.textContent = "Pendiente";
  }
});

bindProfile();
buildCoordinateButtons();
updateProgress();
enablePreviewMode();
