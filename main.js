"use strict";

const audio = document.getElementById("audio");

const statusText = document.getElementById("statusText");
const btnPlay = document.getElementById("btnPlay");
const playIcon = document.getElementById("playIcon");
const btnBack = document.getElementById("btnBack");
const btnFwd = document.getElementById("btnFwd");

const bar = document.getElementById("bar");
const barFill = document.getElementById("barFill");
const barKnob = document.getElementById("barKnob");

const timeCur = document.getElementById("timeCur");
const timeDur = document.getElementById("timeDur");

const vol = document.getElementById("vol");
const btnMute = document.getElementById("btnMute");
const btnLoop = document.getElementById("btnLoop");

const fileInput = document.getElementById("fileInput");

const trackTitle = document.getElementById("trackTitle");
const trackArtist = document.getElementById("trackArtist");

let dragging = false;

function setStatus(text) {
  statusText.textContent = text;
}

function fmtTime(sec) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function setPlayUI(isPlaying) {
  playIcon.textContent = isPlaying ? "❚❚" : "▶";
  setStatus(isPlaying ? "Lecture" : "Pause");
}

async function togglePlay() {
  if (audio.paused) {
    try {
      await audio.play();
    } catch {
      setStatus("Impossible de lancer (clic requis)");
    }
  } else {
    audio.pause();
  }
}

function setProgress() {
  const d = audio.duration || 0;
  const t = audio.currentTime || 0;

  timeCur.textContent = fmtTime(t);
  timeDur.textContent = fmtTime(d);

  const p = d > 0 ? (t / d) * 100 : 0;
  barFill.style.width = `${p}%`;
  barKnob.style.left = `${p}%`;
}

function seekFromEvent(e) {
  const rect = bar.getBoundingClientRect();
  const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
  const p = rect.width > 0 ? x / rect.width : 0;
  const d = audio.duration || 0;
  audio.currentTime = p * d;
}

function jump(seconds) {
  audio.currentTime = Math.max(0, (audio.currentTime || 0) + seconds);
}

function setMuteUI() {
  btnMute.classList.toggle("active", audio.muted);
  setStatus(audio.muted ? "Muet" : (audio.paused ? "Pause" : "Lecture"));
}

function setLoopUI() {
  btnLoop.classList.toggle("active", audio.loop);
}

function loadFile(file) {
  if (!file) return;

  const url = URL.createObjectURL(file);
  audio.src = url;
  audio.load();

  // Nom simple
  trackTitle.textContent = file.name.replace(/\.[^/.]+$/, "");
  trackArtist.textContent = "Fichier local";

  setStatus("Chargé");
  setPlayUI(false);
}

/* Events */
btnPlay.addEventListener("click", togglePlay);

btnBack.addEventListener("click", () => jump(-10));
btnFwd.addEventListener("click", () => jump(10));

audio.addEventListener("play", () => setPlayUI(true));
audio.addEventListener("pause", () => setPlayUI(false));

audio.addEventListener("loadedmetadata", () => {
  setProgress();
  setStatus("Prêt");
});

audio.addEventListener("timeupdate", () => {
  if (!dragging) setProgress();
});

bar.addEventListener("mousedown", (e) => {
  dragging = true;
  seekFromEvent(e);
});

window.addEventListener("mousemove", (e) => {
  if (!dragging) return;
  seekFromEvent(e);
});

window.addEventListener("mouseup", () => {
  dragging = false;
});

vol.addEventListener("input", () => {
  audio.volume = Number(vol.value);
});

btnMute.addEventListener("click", () => {
  audio.muted = !audio.muted;
  setMuteUI();
});

btnLoop.addEventListener("click", () => {
  audio.loop = !audio.loop;
  setLoopUI();
});

fileInput.addEventListener("change", () => {
  const file = fileInput.files && fileInput.files[0];
  loadFile(file);
});

/* Init */
audio.volume = Number(vol.value);
setProgress();
setMuteUI();
setLoopUI();
setStatus("Prêt");