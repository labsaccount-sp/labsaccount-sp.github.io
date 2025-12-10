document.addEventListener("DOMContentLoaded", function () {
  const form = document.getElementById("contactForm");
  const submitBtn = document.getElementById("submitBtn");
  const resultBox = document.getElementById("formResult");

  const firstName = document.getElementById("firstName");
  const lastName = document.getElementById("lastName");
  const email = document.getElementById("email");
  const phone = document.getElementById("phone");
  const address = document.getElementById("address");
  const rating1 = document.getElementById("rating1");
  const rating2 = document.getElementById("rating2");
  const rating3 = document.getElementById("rating3");
  const r1val = document.getElementById("r1val");
  const r2val = document.getElementById("r2val");
  const r3val = document.getElementById("r3val");

  function setError(el, message) {
    el.classList.add("invalid");
    const small = document.querySelector(`.error-text[data-for="${el.id}"]`);
    if (small) small.textContent = message;
  }
  function clearError(el) {
    el.classList.remove("invalid");
    const small = document.querySelector(`.error-text[data-for="${el.id}"]`);
    if (small) small.textContent = "";
  }

  function isNotEmpty(value) {
    return value && value.trim().length > 0;
  }
  function isAlpha(value) {
    return /^[A-Za-z\u00C0-\u024F\s'-]+$/.test(value.trim());
  }
  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }
  function isAddress(value) {
    // simple heuristic: at least 5 chars and contains letter + number or letter + comma
    const v = value.trim();
    return v.length >= 5 && /[A-Za-z\u00C0-\u024F]/.test(v) && /[0-9]|,/.test(v);
  }

  // PHONE: mask and validate Lithuanian mobile like "+370 6xx xxxxx"
  function formatLithuanianPhone(digits) {
    // digits = only numbers (no +)
    // expect local part 8 digits starting with 6
    if (digits.length === 0) return "";
    // strip leading country code 370 if user typed
    if (digits.startsWith("370")) digits = digits.slice(3);
    // ensure does not exceed 8
    digits = digits.slice(0, 8);
    // format: +370 6xx xxxxx
    let formatted = "+370 ";
    if (digits.length >= 1) {
      formatted += digits.slice(0, 3);
    }
    if (digits.length > 3) {
      formatted += " " + digits.slice(3);
    }
    return formatted;
  }

  function validatePhoneDigits(digits) {
    if (digits.startsWith("370")) digits = digits.slice(3);
    return digits.length === 8 && digits[0] === "6";
  }

  function validateFirstName() {
    const v = firstName.value;
    if (!isNotEmpty(v)) { setError(firstName, "Name is required"); return false; }
    if (!isAlpha(v)) { setError(firstName, "Only letters allowed"); return false; }
    clearError(firstName); return true;
  }

  function validateLastName() {
    const v = lastName.value;
    if (!isNotEmpty(v)) { setError(lastName, "Surname is required"); return false; }
    if (!isAlpha(v)) { setError(lastName, "Only letters allowed"); return false; }
    clearError(lastName); return true;
  }

  function validateEmail() {
    const v = email.value;
    if (!isNotEmpty(v)) { setError(email, "Email is required"); return false; }
    if (!isEmail(v)) { setError(email, "Invalid email format"); return false; }
    clearError(email); return true;
  }

  function validateAddress() {
    const v = address.value;
    if (!isNotEmpty(v)) { setError(address, "Address is required"); return false; }
    if (!isAddress(v)) { setError(address, "Please provide a meaningful address (street + number or city)"); return false; }
    clearError(address); return true;
  }

  function validatePhone() {
    const raw = phone.dataset.raw || "";
    if (!isNotEmpty(raw)) { setError(phone, "Phone is required"); return false; }
    if (!validatePhoneDigits(raw)) { setError(phone, "Enter valid Lithuanian mobile (+370 6xx xxxxx)"); return false; }
    clearError(phone); return true;
  }

  function validateRatings() {
    const r1 = Number(rating1.value);
    const r2 = Number(rating2.value);
    const r3 = Number(rating3.value);
    return [r1, r2, r3];
  }

  function updateSubmitState() {
    const ok = validateFirstName() && validateLastName() && validateEmail() && validateAddress() && validatePhone();
    submitBtn.disabled = !ok;
  }

  firstName.addEventListener("input", function () { validateFirstName(); updateSubmitState(); });
  lastName.addEventListener("input", function () { validateLastName(); updateSubmitState(); });
  email.addEventListener("input", function () { validateEmail(); updateSubmitState(); });
  address.addEventListener("input", function () { validateAddress(); updateSubmitState(); });

  rating1.addEventListener("input", function () { r1val.textContent = rating1.value; });
  rating2.addEventListener("input", function () { r2val.textContent = rating2.value; });
  rating3.addEventListener("input", function () { r3val.textContent = rating3.value; });

  phone.addEventListener("input", function (e) {
    const original = phone.value;
    let digits = (original.match(/\d+/g)||[]).join("");
    digits = digits.slice(0, 11);
    phone.dataset.raw = digits;
    phone.value = formatLithuanianPhone(digits);
    updateSubmitState();
  });

  phone.addEventListener("blur", validatePhone);

  updateSubmitState();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!(validateFirstName() && validateLastName() && validateEmail() && validateAddress() && validatePhone())) {
      updateSubmitState();
      return;
    }

    const ratings = validateRatings();
    const avg = (ratings[0] + ratings[1] + ratings[2]) / 3;
    const avgRounded = Math.round(avg * 10) / 10;

    const data = {
      name: firstName.value.trim(),
      surname: lastName.value.trim(),
      email: email.value.trim(),
      phone: phone.value.trim(),
      address: address.value.trim(),
      rating1: ratings[0],
      rating2: ratings[1],
      rating3: ratings[2],
      average: avgRounded
    };

    console.log("Contact form data:", data);
    renderResult(data);
    showSuccessPopup("Form submitted successfully!");

    // optionally reset form
    // form.reset();
    // r1val.textContent = rating1.value;
    // r2val.textContent = rating2.value;
    // r3val.textContent = rating3.value;

    updateSubmitState();
  });

  function renderResult(data) {
    resultBox.innerHTML = "";
    const lines = [
      `Name: ${data.name}`,
      `Surname: ${data.surname}`,
      `Email: ${data.email}`,
      `Phone number: ${data.phone}`,
      `Address: ${data.address}`,
      `Rating 1: ${data.rating1}`,
      `Rating 2: ${data.rating2}`,
      `Rating 3: ${data.rating3}`
    ];
    lines.forEach(line => {
      const p = document.createElement("div");
      p.textContent = line;
      resultBox.appendChild(p);
    });

    const avgLine = document.createElement("div");
    avgLine.style.marginTop = "0.6rem";
    const namePart = document.createElement("strong");
    namePart.textContent = `${data.name} ${data.surname}: `;
    avgLine.appendChild(namePart);

    const avgBadge = document.createElement("span");
    avgBadge.textContent = data.average.toFixed(1);
    avgBadge.classList.add("avg-badge");

    if (data.average <= 4) {
      avgBadge.classList.add("avg-red");
    } else if (data.average <= 7) {
      avgBadge.classList.add("avg-orange");
    } else {
      avgBadge.classList.add("avg-green");
    }
    avgLine.appendChild(avgBadge);
    resultBox.appendChild(avgLine);
  }

  function showSuccessPopup(text) {
    const popup = document.createElement("div");
    popup.className = "form-popup";
    popup.setAttribute("role", "status");
    popup.textContent = text;
    document.body.appendChild(popup);

    setTimeout(() => popup.classList.add("show"), 10);

    setTimeout(() => {
      popup.classList.remove("show");
      setTimeout(() => popup.remove(), 300);
    }, 3000);
  }

});

(function () {
  const ICONS = ["🐶","🐱","🦊","🐼","🦁","🐵","🦄","🐸","🐯","🐨","🐷","🐰"];

  const difficultyEl = document.getElementById("difficulty");
  const startBtn = document.getElementById("startGame");
  const restartBtn = document.getElementById("restartGame");
  const boardEl = document.getElementById("gameBoard");
  const movesEl = document.getElementById("movesCount");
  const matchesEl = document.getElementById("matchesCount");
  const winEl = document.getElementById("winMessage");
  const timerEl = document.getElementById("timer");
  const bestEasyEl = document.getElementById("best-easy");
  const bestHardEl = document.getElementById("best-hard");

  let cols = 4, rows = 3;
  let flipped = [];
  let lockBoard = false;
  let moves = 0;
  let matches = 0;
  let totalPairs = 0;
  let timerInterval = null;
  let secondsElapsed = 0;
  let started = false;
  let currentDifficulty = "easy";

  const KEY_BEST_EASY = "memory_best_easy";
  const KEY_BEST_HARD = "memory_best_hard";

  function formatTime(s) {
    const mm = String(Math.floor(s/60)).padStart(2,"0");
    const ss = String(s%60).padStart(2,"0");
    return `${mm}:${ss}`;
  }

  function loadBests() {
    const be = localStorage.getItem(KEY_BEST_EASY);
    const bh = localStorage.getItem(KEY_BEST_HARD);
    bestEasyEl.textContent = be ? be + " moves" : "—";
    bestHardEl.textContent = bh ? bh + " moves" : "—";
  }

  // build board using chosen difficulty
  function setDifficulty(diff) {
    currentDifficulty = diff;
    if (diff === "easy") { cols = 4; rows = 3; }
    else { cols = 6; rows = 4; }
    boardEl.classList.remove("easy","hard");
    boardEl.classList.add(diff === "easy" ? "easy" : "hard");
  }

  // generate an array of pairs and shuffle
  function generateDeck() {
    const cardsCount = cols * rows;
    const pairsCount = cardsCount / 2;
    totalPairs = pairsCount;
    const chosen = ICONS.slice(0);
    while (chosen.length < pairsCount) chosen.push(...ICONS);
    const items = shuffle(chosen).slice(0, pairsCount);
    const deck = shuffle([...items, ...items]);
    return deck;
  }

  function shuffle(array) {
    const a = array.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderBoard(deck) {
    boardEl.innerHTML = "";
    deck.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "card";
      card.dataset.value = item;
      card.dataset.index = idx;

      const inner = document.createElement("div");
      inner.className = "card-inner";

      const front = document.createElement("div");
      front.className = "card-face card-front";
      front.textContent = item;

      const back = document.createElement("div");
      back.className = "card-face card-back";
      back.innerHTML = "&#9733;"; // star icon for back

      inner.appendChild(front);
      inner.appendChild(back);
      card.appendChild(inner);

      card.addEventListener("click", onCardClick);
      boardEl.appendChild(card);
    });

    boardEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  }

  function onCardClick(e) {
    if (lockBoard) return;
    const card = e.currentTarget;
    if (card.classList.contains("matched") || card.classList.contains("flip")) return;

    if (!started) startTimer();

    flipCard(card);

    flipped.push(card);
    if (flipped.length === 2) {
      moves++;
      movesEl.textContent = moves;
      checkMatch();
    }
  }

  function flipCard(card) {
    card.classList.add("flip");
    card.querySelector(".card-inner").style.transform = "rotateY(180deg)";
  }
  function unflipCard(card) {
    card.classList.remove("flip");
    card.querySelector(".card-inner").style.transform = "";
  }

  function checkMatch() {
    const [a, b] = flipped;
    if (!a || !b) return;
    const valA = a.dataset.value;
    const valB = b.dataset.value;
    if (valA === valB) {
      a.classList.add("matched");
      b.classList.add("matched");
      matches++;
      matchesEl.textContent = matches;
      flipped = [];
      if (matches === totalPairs) onWin();
    } else {
      lockBoard = true;
      setTimeout(() => {
        unflipCard(a);
        unflipCard(b);
        flipped = [];
        lockBoard = false;
      }, 900);
    }
  }

  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    started = true;
    secondsElapsed = 0;
    timerEl.textContent = formatTime(secondsElapsed);
    timerInterval = setInterval(() => {
      secondsElapsed++;
      timerEl.textContent = formatTime(secondsElapsed);
    }, 1000);
  }
  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    started = false;
  }

  function onWin() {
    stopTimer();
    winEl.textContent = `You won! Moves: ${moves}. Time: ${formatTime(secondsElapsed)}.`;
    winEl.classList.add("show");

    const key = currentDifficulty === "easy" ? KEY_BEST_EASY : KEY_BEST_HARD;
    const prev = parseInt(localStorage.getItem(key), 10);
    if (!prev || moves < prev) {
      localStorage.setItem(key, moves);
      loadBests();
      winEl.textContent += " New best!";
    }
  }

  function resetState() {
    flipped = [];
    lockBoard = false;
    moves = 0;
    matches = 0;
    movesEl.textContent = moves;
    matchesEl.textContent = matches;
    winEl.classList.remove("show");
    winEl.textContent = "";
    stopTimer();
    timerEl.textContent = "00:00";
    started = false;
  }

  function initGame() {
    setDifficulty(difficultyEl.value);
    resetState();
    const deck = generateDeck();
    renderBoard(deck);
  }

  startBtn.addEventListener("click", function () {
    resetState();
    const deck = generateDeck();
    renderBoard(deck);
  });

  restartBtn.addEventListener("click", function () {
    resetState();
    const deck = generateDeck();
    renderBoard(deck);
  });

  difficultyEl.addEventListener("change", function () {
    setDifficulty(this.value);
    resetState();
    const deck = generateDeck();
    renderBoard(deck);
  });

  setDifficulty(difficultyEl.value);
  loadBests();
  const initialDeck = generateDeck();
  renderBoard(initialDeck);

})();
