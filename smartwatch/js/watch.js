const screen = document.getElementById("watchScreen");
const btnHome = document.getElementById("btnHome");
const btnMenu = document.getElementById("btnMenu");
const btnTheme = document.getElementById("btnTheme");

let lightMode = false;

function showHome() {
  screen.innerHTML = `
    <div class="clock">
      <h1 id="timeNow"></h1>
      <p id="dateNow"></p>
    </div>
  `;
}

function updateClock() {
  const now = new Date();
  document.getElementById("timeNow").textContent = now.toLocaleTimeString();
  document.getElementById("dateNow").textContent = now.toDateString();
}
setInterval(() => {
  if (document.getElementById("timeNow")) updateClock();
}, 1000);

function showMenu() {
  screen.innerHTML = `
    <div class="menu-grid">
      <div class="menu-item" onclick="showSteps()">👟</div>
      <div class="menu-item" onclick="showHeart()">❤️</div>
      <div class="menu-item" onclick="showWeather()">🌤️</div>
      <div class="menu-item" onclick="showTimer()">⏱️</div>
    </div>
  `;
}

let steps = 0;
function showSteps() {
  screen.innerHTML = `
    <div class="widget">
      <h2>Steps</h2>
      <h1>${steps}</h1>
      <button onclick="steps+=1; showSteps()">+1</button>
      <button onclick="steps+=10; showSteps()">+10</button>
    </div>
  `;
}

function showHeart() {
  const bpm = Math.floor(60 + Math.random() * 60);
  screen.innerHTML = `
    <div class="widget">
      <h2>Heart Rate</h2>
      <h1>${bpm} bpm</h1>
      <button onclick="showHeart()">Measure Again</button>
    </div>
  `;
}

function showWeather() {
  const temp = (Math.random() * 15 + 10).toFixed(1);
  screen.innerHTML = `
    <div class="widget">
      <h2>Weather</h2>
      <h1>${temp} °C</h1>
      <button onclick="showWeather()">Refresh</button>
    </div>
  `;
}

let timer = 0;
let timerInt = null;

function showTimer() {
  screen.innerHTML = `
    <div class="widget">
      <h2>Timer</h2>
      <h1 id="timerDisp">${formatTime(timer)}</h1>
      <button onclick="startTimer()">Start</button>
      <button onclick="stopTimer()">Stop</button>
      <button onclick="resetTimer()">Reset</button>
    </div>
  `;
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function startTimer() {
  if (timerInt) return;
  timerInt = setInterval(() => {
    timer++;
    if (document.getElementById("timerDisp"))
      document.getElementById("timerDisp").textContent = formatTime(timer);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInt);
  timerInt = null;
}

function resetTimer() {
  timer = 0;
  if (document.getElementById("timerDisp"))
    document.getElementById("timerDisp").textContent = "00:00";
}

btnTheme.addEventListener("click", () => {
  lightMode = !lightMode;
  document.body.classList.toggle("light", lightMode);
});

btnHome.addEventListener("click", showHome);
btnMenu.addEventListener("click", showMenu);

showHome();
