// ===== Мұғалім кестесіне жіберу URL =====
const RESULTS_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbw1mP2CMXPrKhuwH3tClUiDZIt-5-sHPQgg8M2uRDAGEZ4FYu_tLyemFOGaBEqobZwQow/exec";

// ====== Глобал күй ======
let currentTaskIndex = 0;
let attemptsLeft = 1;          // 1 рет қайта көруге болады
let score = 0;
let studentName = "";

// Қате профилі (типтер)
let errorProfile = {
  densityError: 0,
  mixingError: 0,
  evaporationError: 0,
  percentError: 0,
  equationError: 0,
  hydrateError: 0,
  gasError: 0
};

// Remedial (түзету) режимі
let remedialMode = false;
let remedialType = null;
let savedTaskIndex = null;     // қай негізгі есептен кеткенін сақтау

// ====== Негізгі есептер ======
const tasks = [
  {
    id: "Q1",
    question:
      "1) ρ=1,25 г/мл болатын 200 мл 24% NaCl ерітіндісіне 100 мл су қосылды. Жаңа массалық үлес (%)?",
    hint:
      "Алдымен m=ρ·V. Сұйылтуда еріген зат массасы өзгермейді, тек жалпы масса өседі. ω2 = m(зат)/m(жалпы)·100%.",
    errorType: "densityError",
    answers: [
      { text: "17.14%", correct: true },
      { text: "24%", correct: false },
      { text: "12%", correct: false },
      { text: "20%", correct: false }
    ]
  },
  {
    id: "Q2",
    question:
      "2) 300 мл (ρ=1,10 г/мл, 15%) және 200 мл (ρ=1,20 г/мл, 30%) қант ерітінділері араластырылды. Жаңа концентрация (%)?",
    hint:
      "Проценттер қосылмайды. Әр ерітінді үшін m=ρV, кейін m(зат)=ω·m. Соңында ωжалпы = mзатжалпы/mжалпы.",
    errorType: "mixingError",
    answers: [
      { text: "45%", correct: false },
      { text: "21.32%", correct: true },
      { text: "30%", correct: false },
      { text: "22%", correct: false }
    ]
  },
  {
    id: "Q3",
    question:
      "3) ρ=1,18 г/мл болатын 500 мл 12% ерітіндіден 150 г су буланды. Жаңа концентрация (%)?",
    hint:
      "Буланғанда еріген зат массасы сақталады. Жалпы масса азаяды: m2 = m1 − 150 г. ω2 = m(зат)/m2.",
    errorType: "evaporationError",
    answers: [
      { text: "16.09%", correct: true },
      { text: "12%", correct: false },
      { text: "18%", correct: false },
      { text: "14%", correct: false }
    ]
  },
  {
    id: "Q4",
    question:
      "4) Газ қоспасы 40 л: 12 л — N₂, 18 л — O₂, қалғаны — CO₂. N₂ көлемдік үлесі (%)?",
    hint:
      "Көлемдік үлес: φ = Vгаз / Vжалпы · 100%. Бұл жерде масса керек емес.",
    errorType: "gasError",
    answers: [
      { text: "45%", correct: false },
      { text: "25%", correct: false },
      { text: "30%", correct: true },
      { text: "35%", correct: false }
    ]
  },
  {
    id: "Q5",
    question:
      "5) ρ=1,30 г/мл болатын 400 мл 25% ерітіндідегі еріген зат массасы?",
    hint:
      "m(ерітінді)=ρ·V. m(зат)=(25/100)·m(ерітінді) = 0.25·m(ерітінді).",
    errorType: "percentError",
    answers: [
      { text: "25 г", correct: false },
      { text: "100 г", correct: false },
      { text: "520 г", correct: false },
      { text: "130 г", correct: true }
    ]
  },
  {
    id: "Q6",
    question:
      "6) 250 г 10% CuSO₄ ерітінді дайындау үшін CuSO₄·5H₂O қанша керек? (M(CuSO₄)=160, M(CuSO₄·5H₂O)=250)",
    hint:
      "Алдымен таза CuSO₄ массасы: 0.10·250=25 г. Сосын гидрат массасы: 25·(250/160).",
    errorType: "hydrateError",
    answers: [
      { text: "39 г", correct: true },
      { text: "25 г", correct: false },
      { text: "50 г", correct: false },
      { text: "45 г", correct: false }
    ]
  },
  {
    id: "Q7",
    question:
      "7) ρ=1,20 г/мл 300 мл 20% ерітіндіге ρ=1,40 г/мл 50% ерітіндіден x мл қосты. Нәтиже 35%. x?",
    hint:
      "m1=ρ1V1, mзат1=0.20·m1. m2=ρ2·x, mзат2=0.50·m2. (mзат1+mзат2)/(m1+m2)=0.35 теңдеу құр.",
    errorType: "equationError",
    answers: [
      { text: "200 мл", correct: false },
      { text: "257 мл", correct: true },
      { text: "150 мл", correct: false },
      { text: "300 мл", correct: false }
    ]
  },
{
  id: "Q8",
  question: "8) ρ=1,24 г/мл болатын 400 мл 28% ерітіндіге 200 мл су қосты. Кейін қоспадан 180 г су буланды. Соңғы ерітіндінің концентрациясы (%)?",
  hint: "m1=ρV. Сұйылтуда m(зат) сақталады. Буланғанда да m(зат) сақталады, тек жалпы масса азаяды: mсоң = m1+msu - 180.",
  errorType: "evaporationError",
  answers: [
    { text: "26.91%", correct: true },
    { text: "19.95%", correct: false }, // булануды есептемей (тек сұйылту)
    { text: "28.00%", correct: false }, // “су қоссақ та өзгермейді” деген қате
    { text: "34.74%", correct: false }  // 180-ді қате бағытта қолдану (қосу сияқты)
  ]
},

{
  id: "Q9",
  question: "9) 600 г 15% ерітіндіні қыздырғанда ерітіндінің массасы 480 г болды. Соңғы ерітіндінің концентрациясы (%)?",
  hint: "Буланғанда еріген зат массасы сақталады: m(зат)=0.15·600. Жаңа ω = m(зат)/480·100%.",
  errorType: "evaporationError",
  answers: [
    { text: "15.00%", correct: false }, // “процент сақталады” қате
    { text: "18.75%", correct: true },
    { text: "12.00%", correct: false }, // массаның азаюын кері түсіну
    { text: "20.00%", correct: false }  // жуық, бірақ қате
  ]
},

{
  id: "Q10",
  question: "10) 500 г 12% CuSO₄ ерітіндісін CuSO₄·5H₂O арқылы дайындау керек. Қанша г CuSO₄·5H₂O және қанша г су алу керек?",
  hint: "m(CuSO4)=0.12·500=60 г. m(гидрат)=60·250/160. Су: 500 − m(гидрат).",
  errorType: "hydrateError",
  answers: [
    { text: "60 г гидрат және 440 г су", correct: false },     // гидратты CuSO4-пен шатастыру
    { text: "93.75 г гидрат және 350 г су", correct: false },  // жалпы массаны дұрыс толықтырмау
    { text: "93.75 г гидрат және 406.25 г су", correct: true },
    { text: "100 г гидрат және 400 г су", correct: false }     // жуық, бірақ қате
  ]
},

{
  id: "Q11",
  question: "11) 50 г CuSO₄·5H₂O қыздырғанда толық сусызданды (CuSO₄ түзілді). Қанша г су бөлінеді және қанша г CuSO₄ қалады?",
  hint: "CuSO₄ массасы: 50·160/250. Су: 50 − m(CuSO4).",
  errorType: "hydrateError",
  answers: [
    { text: "18 г су және 32 г CuSO₄", correct: true },
    { text: "10 г су және 40 г CuSO₄", correct: false }, // пропорцияны қате алу
    { text: "20 г су және 30 г CuSO₄", correct: false }, // жуық, бірақ қате
    { text: "32 г су және 18 г CuSO₄", correct: false }  // орындарын ауыстыру
  ]
},

{
  id: "Q12",
  question: "12) ρ=1,18 г/мл болатын 350 мл 16% ерітіндіге 150 мл су қосты. Алынған ерітіндінің массалық үлесі (%)?",
  hint: "m1=ρV. m(зат)=0.16·m1. Су қосқанда m(зат) сақталады, mжалпы = m1 + 150.",
  errorType: "densityError",
  answers: [
    { text: "16.00%", correct: false }, // “процент өзгермейді”
    { text: "10.67%", correct: false }, // 350 г деп қате алу (тығыздықты елемеу)
    { text: "13.60%", correct: false },  // 150-ді қате қолдану/шала есептеу
    { text: "11.74%", correct: true }
  ]
}
];

// ====== Түзету есептері (remedial) ======
const remedialTasks = {
  densityError: {
    question: "Түзету (тығыздық): ρ=1,2 г/мл, V=100 мл. Ерітінді массасы қанша?",
    answers: [
      { text: "120 г", correct: true },
      { text: "100 г", correct: false },
      { text: "1.2 г", correct: false }
    ]
  },
  mixingError: {
    question: "Түзету (араластыру): 100 г 10% + 100 г 20% → жаңа концентрация?",
    answers: [
      { text: "15%", correct: true },
      { text: "30%", correct: false },
      { text: "10%", correct: false }
    ]
  },
  evaporationError: {
    question: "Түзету (буландыру): Буланғанда қайсысы сақталады?",
    answers: [
      { text: "Еріген зат массасы сақталады", correct: true },
      { text: "Ерітінді массасы сақталады", correct: false }
    ]
  },
  percentError: {
    question: "Түзету (процент): 25% = ? (бөлшек түрінде)",
    answers: [
      { text: "25", correct: false },
      { text: "0.25", correct: true },
      { text: "2.5", correct: false }
    ]
  },
  equationError: {
    question: "Түзету (теңдеу): Қоспа үшін дұрыс қатынас қайсы?",
    answers: [
      { text: "(mзат1+mзат2)/(m1+m2)", correct: true },
      { text: "ω1+ω2", correct: false }
    ]
  },
  hydrateError: {
    question: "Түзету (кристаллогидрат): 10% ерітінді деген – бұл ...",
    answers: [
      { text: "CuSO₄ массалық үлесі 10%", correct: true },
      { text: "CuSO₄·5H₂O массалық үлесі 10%", correct: false }
    ]
  },
  gasError: {
    question: "Түзету (газ): Көлемдік үлес формуласы?",
    answers: [
     { text: "mгаз/mжалпы·100%", correct: false },
     { text: "Vгаз/Vжалпы·100%", correct: true }
      
    ]
  }
};

// ====== UI көмекші ======
function $(id) { return document.getElementById(id); }

function showInfo(message) {
  const box = $("info");
  box.innerText = message;
  box.style.display = "block";
}

function hideInfo() {
  const box = $("info");
  box.innerText = "";
  box.style.display = "none";
}

function updateDisplay() {
  $("score").innerText = "Ұпай: " + score.toFixed(1);
  $("errors").innerText =
    "Қателер → " +
    "Тығыздық: " + errorProfile.densityError +
    " | Араластыру: " + errorProfile.mixingError +
    " | Буландыру: " + errorProfile.evaporationError +
    " | %: " + errorProfile.percentError +
    " | Теңдеу: " + errorProfile.equationError +
    " | Гидрат: " + errorProfile.hydrateError +
    " | Газ: " + errorProfile.gasError;
}

// ====== Сақтау/жүктеу ======
function storageKey() { return "chemApp_" + studentName; }

async function sendResultsToTeacherSheet() {
  if (!studentName) return;
  if (!RESULTS_ENDPOINT) return;

  const payload = {
    studentName,
    score,
    currentTaskIndex,
    errorProfile
  };

  try {
    // CORS үшін no-cors
    await fetch(RESULTS_ENDPOINT, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
  } catch (e) {
    // интернет әлсіз болса — үндемей қоямыз
  }
}

function saveStudentData() {
  if (!studentName) return;

  const data = { score, currentTaskIndex, errorProfile };
  localStorage.setItem(storageKey(), JSON.stringify(data));

  // Мұғалім кестесіне жіберу
  sendResultsToTeacherSheet();
}

function loadStudentData() {
  const raw = localStorage.getItem(storageKey());
  if (!raw) return;

  try {
    const parsed = JSON.parse(raw);
    score = typeof parsed.score === "number" ? parsed.score : 0;
    currentTaskIndex = Number.isInteger(parsed.currentTaskIndex) ? parsed.currentTaskIndex : 0;
    if (parsed.errorProfile) errorProfile = { ...errorProfile, ...parsed.errorProfile };
  } catch (e) {}
}

// ====== Логин ======
function login() {
  const input = $("studentNameInput").value.trim();
  if (!input) return alert("Атыңды енгіз!");

  studentName = input;
  localStorage.setItem("currentStudent", studentName);

  loadStudentData();

  $("loginSection").style.display = "none";
  $("appSection").style.display = "block";
  $("welcome").innerText = "Қош келдің, " + studentName + "!";

  updateDisplay();
  showTask();
}

function logout() {
  localStorage.removeItem("currentStudent");
  location.reload();
}

// ====== Негізгі логика ======
function shouldGoRemedial() {
  // Қате типі 2-ден көп болса (≥2)
  for (const type in errorProfile) {
    if (errorProfile[type] >= 2) return type;
  }
  return null;
}

function renderTask(task) {
  $("question").innerText = task.question;
  const answersDiv = $("answers");
  answersDiv.innerHTML = "";

  task.answers.forEach(ans => {
    const btn = document.createElement("button");
    btn.innerText = ans.text;
    btn.onclick = () => checkAnswer(ans.correct);
    answersDiv.appendChild(btn);
  });
}

function showTask() {
  if (!remedialMode) {
    const type = shouldGoRemedial();
    if (type) {
      remedialMode = true;
      remedialType = type;
      savedTaskIndex = currentTaskIndex;
      attemptsLeft = 1;
      hideInfo();
      renderTask(remedialTasks[type]);
      saveStudentData();
      updateDisplay();
      return;
    }
  }

  if (currentTaskIndex >= tasks.length) {
    $("question").innerText = "Барлық есептер аяқталды! 🎉";
    $("answers").innerHTML = "";
    showInfo("Жалпы ұпай: " + score.toFixed(1));
    saveStudentData();
    updateDisplay();
    return;
  }

  attemptsLeft = 1;
  hideInfo();
  renderTask(tasks[currentTaskIndex]);
}

function checkAnswer(isCorrect) {
  if (isCorrect) {
    if (remedialMode) {
      errorProfile[remedialType] = 0;
      remedialMode = false;
      remedialType = null;

      currentTaskIndex = savedTaskIndex;
      savedTaskIndex = null;

      saveStudentData();
      updateDisplay();
      alert("Түзету аяқталды 👍 Енді бастапқы есепке қайта ораламыз.");
      showTask();
      return;
    }

    score += (attemptsLeft === 1 ? 1 : 0.5);
    currentTaskIndex++;

    saveStudentData();
    updateDisplay();
    hideInfo();
    showTask();
    return;
  }

  // Қате жауап
  if (remedialMode) {
    showInfo("Қате ❌ Түзету есебін қайта байқап көр.");
    return;
  }

  const task = tasks[currentTaskIndex];
  errorProfile[task.errorType]++;

  if (attemptsLeft > 0) {
    attemptsLeft--;
    showInfo("Қате ❌ Түсіндірме: " + task.hint + " (Қайта байқап көр)");
  } else {
    showInfo("Қате ❌ Екі рет қателестің, келесі есепке өтеміз.");
    currentTaskIndex++;
  }

  saveStudentData();
  updateDisplay();
  showTask();
}

// ====== Авто-кіру ======
window.onload = function () {
  const savedStudent = localStorage.getItem("currentStudent");
  if (savedStudent) {
    studentName = savedStudent;

    $("loginSection").style.display = "none";
    $("appSection").style.display = "block";
    $("welcome").innerText = "Қош келдің, " + studentName + "!";

    loadStudentData();
    updateDisplay();
    showTask();
  }
};


