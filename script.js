let startTime = 0;
let updatedTime = 0;
let difference = 0;
let timerInterval;
let running = false;

let laps = JSON.parse(localStorage.getItem("laps")) || [];
let history = JSON.parse(localStorage.getItem("history")) || [];

const display = document.getElementById("display");
const startStopBtn = document.getElementById("startStopBtn");
const resetBtn = document.getElementById("resetBtn");
const lapBtn = document.getElementById("lapBtn");
const saveBtn = document.getElementById("saveBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const lapsList = document.getElementById("lapsList");
const historyList = document.getElementById("historyList");
const toggleHistoryBtn = document.getElementById("toggleHistoryBtn");
const historyContainer = document.getElementById("historyContainer");

function formatTime(ms) {
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((ms % (1000 * 60)) / 1000);
  const hundredths = Math.floor((ms % 1000) / 10);
  return `${String(hours).padStart(2,"0")}:${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}.${String(hundredths).padStart(2,"0")}`;
}

function updateTime() {
  updatedTime = new Date().getTime();
  difference = updatedTime - startTime;
  display.textContent = formatTime(difference);
}

function computeLapIntervals() {
  const intervals = [];
  for (let i = 0; i < laps.length; i++) {
    const current = laps[i].timeMs;
    const previous = i === 0 ? 0 : laps[i - 1].timeMs;
    intervals.push(current - previous);
  }
  return intervals;
}

function renderLaps() {
  lapsList.innerHTML = "";
  if (laps.length === 0) return;

  const intervals = computeLapIntervals();
  const min = Math.min(...intervals);
  const max = Math.max(...intervals);

  intervals.forEach((intervalMs, idx) => {
    const li = document.createElement("li");
    li.classList.add("lap-item");

    if (intervalMs === min) li.classList.add("fastest");
    if (intervalMs === max) li.classList.add("slowest");

    li.innerHTML = `
      <div>
        <strong>Lap ${idx + 1}</strong><br>
        <small style="opacity:0.8">Cumulative: ${formatTime(laps[idx].timeMs)}</small>
      </div>
      <div style="text-align:right">${formatTime(intervalMs)}</div>
    `;
    lapsList.appendChild(li);
  });
}

function renderHistory() {
  historyList.innerHTML = "";
  if (history.length === 0) {
    historyList.innerHTML = "<p style='opacity:0.7'>No history saved</p>";
    return;
  }

  history.forEach((session, i) => {
    const li = document.createElement("li");
    li.classList.add("history-item");
    li.innerHTML = `
      <strong>Session ${i + 1}</strong>
      <span>${session.date}</span>
      <span>Total Laps: ${session.laps.length}</span>
      <span>Duration: ${formatTime(session.totalTime)}</span>
    `;
    historyList.appendChild(li);
  });
}

startStopBtn.addEventListener("click", () => {
  if (!running) {
    running = true;
    startTime = new Date().getTime() - difference;
    timerInterval = setInterval(updateTime, 10);
    startStopBtn.textContent = "Pause";
    startStopBtn.style.background = "#2962ff";
  } else {
    running = false;
    clearInterval(timerInterval);
    startStopBtn.textContent = "Start";
    startStopBtn.style.background = "#00c853";
  }
});

lapBtn.addEventListener("click", () => {
  if (!running) return;
  const currentMs = difference;
  laps.push({ timeMs: currentMs });
  localStorage.setItem("laps", JSON.stringify(laps));
  renderLaps();
});

resetBtn.addEventListener("click", () => {
  const keep = confirm("Keep current laps?");
  if (!keep) {
    laps = [];
    localStorage.removeItem("laps");
  }
  running = false;
  clearInterval(timerInterval);
  difference = 0;
  display.textContent = "00:00:00.00";
  startStopBtn.textContent = "Start";
  startStopBtn.style.background = "#00c853";
  renderLaps();
});

saveBtn.addEventListener("click", () => {
  if (laps.length === 0) return alert("No laps to save!");

  const session = {
    date: new Date().toLocaleString(),
    laps: laps,
    totalTime: difference
  };

  history.push(session);
  localStorage.setItem("history", JSON.stringify(history));
  alert("Session saved successfully!");
  renderHistory();
});

clearHistoryBtn.addEventListener("click", () => {
  if (confirm("Clear all history?")) {
    history = [];
    localStorage.removeItem("history");
    renderHistory();
  }
});

toggleHistoryBtn.addEventListener("click", () => {
  historyContainer.classList.toggle("hidden");
  toggleHistoryBtn.textContent = historyContainer.classList.contains("hidden")
    ? "📜 Show History"
    : "📕 Hide History";
});

renderLaps();
renderHistory();
