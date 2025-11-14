const TESTS = {
  english: {
    id: 'english',
    title: 'Английский — определение уровня (A1 → C2)',
    timeLimitSec: 180,
    questions: [
      {q: 'Choose the correct article: "I saw ___ elephant at the zoo."', options: ['a', 'an', 'the', 'no article'], a:1},
      {q: 'Choose the correct form: "If I ___ you, I would apologize."', options: ['am', 'was', 'were', 'will be'], a:2},
      {q: 'Select the synonym of "abundant".', options: ['scarce','plentiful','tiny','weak'], a:1},
      {q: 'Choose the phrase with correct preposition: "He is good ___ tennis."', options: ['on','in','at','for'], a:2},
      {q: 'Identify the correct past perfect sentence.', options: [
        'She had left before I arrived.',
        'She left before I had arrived.',
        'She has left before I arrived.',
        'She left before I arrived.'
      ], a:0},
    ],
    grading: [
      {min:0, level:'A1'},
      {min:20, level:'A2'},
      {min:40, level:'B1'},
      {min:60, level:'B2'},
      {min:75, level:'C1'},
      {min:90, level:'C2'}
    ]
  },

  school: {
    id: 'school',
    title: 'Общие школьные предметы',
    timeLimitSec: 240,
    questions: [
      {q:'Какова формула площади круга?', options:['π·r','2π·r','π·r²','π·r³'], a:2},
      {q:'Кто автор романа "Война и мир"?', options:['Пушкин','Толстой','Достоевский','Гоголь'], a:1},
      {q:'Что обозначает химическая формула H₂O?', options:['Кислород','Соль','Вода','Водород'], a:2},
      {q:'Какова производная функции f(x)=x²?', options:['2x','x','x²','1'], a:0},
      {q:'Какой орган отвечает за перекачку крови в организме?', options:['Мозг','Лёгкие','Сердце','Печень'], a:2}
    ],
    grading:[
      {min:0, level:'Низкий'},
      {min:40, level:'Средний'},
      {min:70, level:'Высокий'}
    ]
  },

  prog: {
    id: 'prog',
    title: 'Языки программирования',
    timeLimitSec: 420,
    questions:[
      {
        q: 'В чём разница между event loop и call stack в JavaScript?',
        options: [
          'Event loop — это стек вызовов, call stack — очередь событий.',
          'Call stack содержит синхронные вызовы, event loop управляет обработкой задач и микротасков.',
          'Они идентичны.',
          'Event loop — это синтаксическая конструкция языка.'
        ],
        a:1
      },
      {
        q: 'Что НЕ относится к парадигме функционального программирования?',
        options: ['Чистые функции','Неизменяемое состояние','Функции высшего порядка','Композиция функций'],
        a:1
      },
      {
        q: 'Какой алгоритм гарантированно дает сложность O(n log n) в худшем случае?',
        options: ['Bubble sort','Quick sort','Merge sort','Insertion sort'],
        a:2
      },
      {
        q: 'Что делает ключевое слово "virtual" в C++?',
        options: [
          'Создаёт виртуальную переменную',
          'Обеспечивает возможность виртуальных функций и динамического диспетчинга',
          'Ограничивает доступ к классу',
          'Оптимизирует выполнение кода'
        ],
        a:1
      },
      {
        q: 'Что описывает теорема CAP для распределённых систем?',
        options: [
          'Можно одновременно обеспечить Consistency, Availability и Partition tolerance',
          'CAP — про память и процессор',
          'В условиях сетевого разделения можно выбрать максимум два из трёх: Consistency, Availability, Partition tolerance',
          'Относится к UI дизайну'
        ],
        a:2
      }
    ],
    grading:[
      {min:0, level:'Junior'},
      {min:40, level:'Middle'},
      {min:70, level:'Senior'},
      {min:90, level:'Guru'}
    ]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  document.body.addEventListener('click', (ev) => {
    const target = ev.target.closest('[data-route]');
    if(target){
      ev.preventDefault();
      const route = target.getAttribute('data-route');
      navigateTo(route);
      const navList = document.getElementById('navList');
      navList && navList.classList.remove('show');
      const navToggle = document.getElementById('navToggle');
      navToggle && navToggle.setAttribute('aria-expanded','false');
    }
  });

  document.body.addEventListener('click', (ev) => {
    const t = ev.target.closest('[data-test]');
    if(t){
      ev.preventDefault();
      const testId = t.getAttribute('data-test');
      startTest(testId);
      navigateTo('tests');
    }
  });

  const navToggle = document.getElementById('navToggle');
  const navList = document.getElementById('navList');
  navToggle && navToggle.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navList.classList.toggle('show');
  });

  navigateTo('home');
});

function navigateTo(route){
  if(!route) return;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const target = document.getElementById(route);
  if(target) target.classList.add('active');
  window.scrollTo({top:0,behavior:'smooth'});
}

let currentTest = null;
let currentIndex = 0;
let selectedAnswer = null;
let score = 0;
let timerInterval = null;
let remainingSec = 0;

function startTest(id){
  if(!TESTS[id]) return;
  currentTest = JSON.parse(JSON.stringify(TESTS[id])); 
  currentIndex = 0;
  score = 0;
  selectedAnswer = null;
  remainingSec = currentTest.timeLimitSec || 0;

  renderTestShell(currentTest);
  renderQuestion();
  startTimer();
}

function renderTestShell(test){
  const area = document.getElementById('testArea');
  area.innerHTML = '';

  const meta = document.createElement('div');
  meta.className = 'test-meta';
  meta.innerHTML = `
    <div>
      <h3>${escapeHtml(test.title)}</h3>
      <p class="muted">Вопросов: ${test.questions.length} — Время: ${formatTime(test.timeLimitSec)}</p>
    </div>
    <div class="controls">
      <div class="progress" aria-hidden="true"><i id="progressBar"></i></div>
      <div class="timer" id="timerDisplay">${formatTime(remainingSec)}</div>
    </div>
  `;
  area.appendChild(meta);

  const content = document.createElement('div');
  content.id = 'testContent';
  content.className = 'q-area';
  area.appendChild(content);
}

function renderQuestion(){
  if(!currentTest) return;
  const qObj = currentTest.questions[currentIndex];
  const content = document.getElementById('testContent');
  content.innerHTML = '';

  if(!qObj){
    showResult();
    return;
  }

  const qCard = document.createElement('div');
  qCard.className = 'q-card';
  qCard.innerHTML = `
    <div class="q-head">
      <strong>Вопрос ${currentIndex + 1} из ${currentTest.questions.length}</strong>
    </div>
    <div class="q-text"><p>${escapeHtml(qObj.q)}</p></div>
  `;

  const answers = document.createElement('div');
  answers.className = 'answers';

  qObj.options.forEach((opt, idx) => {
    const button = document.createElement('button');
    button.className = 'answer';
    button.type = 'button';
    button.innerText = opt;
    button.dataset.idx = idx;
    button.addEventListener('click', () => {
      answers.querySelectorAll('.answer').forEach(a => a.classList.remove('selected'));
      button.classList.add('selected');
      selectedAnswer = idx;
    });
    answers.appendChild(button);
  });

  qCard.appendChild(answers);

  const nav = document.createElement('div');
  nav.className = 'test-nav';
  nav.style.marginTop = '12px';
  nav.innerHTML = `
    <button id="skipBtn" class="btn ghost">Пропустить</button>
    <button id="submitBtn" class="btn">Ответить</button>
  `;
  qCard.appendChild(nav);

  content.appendChild(qCard);

  document.getElementById('submitBtn').addEventListener('click', () => {
    submitAnswer();
  });
  document.getElementById('skipBtn').addEventListener('click', () => {
    selectedAnswer = null;
    nextQuestion();
  });

  updateProgress();
}

function submitAnswer(){
  if(!currentTest) return;
  const qObj = currentTest.questions[currentIndex];
  const chosen = selectedAnswer;
  if(chosen === null || chosen === undefined){
    if(!confirm('Вы не выбрали ответ. Пропустить вопрос?')) return;
    nextQuestion();
    return;
  }

  if(chosen === qObj.a){
    score++;
  }

  nextQuestion();
}

function nextQuestion(){
  selectedAnswer = null;
  currentIndex++;
  if(currentIndex >= currentTest.questions.length){
    clearInterval(timerInterval);
    showResult();
  } else {
    renderQuestion();
  }
}

function updateProgress(){
  const bar = document.getElementById('progressBar');
  if(!bar || !currentTest) return;
  const percent = Math.round((currentIndex / currentTest.questions.length) * 100);
  bar.style.width = percent + '%';
}

function startTimer(){
  clearInterval(timerInterval);
  const timerDisplay = document.getElementById('timerDisplay');
  if(!timerDisplay) return;

  timerDisplay.textContent = formatTime(remainingSec);

  timerInterval = setInterval(() => {
    remainingSec--;
    timerDisplay.textContent = formatTime(remainingSec);
    if(remainingSec <= 0){
      clearInterval(timerInterval);
      alert('Время вышло!');
      showResult();
    }
  }, 1000);
}

function showResult(){
  const area = document.getElementById('testArea');
  area.innerHTML = '';

  const total = currentTest.questions.length;
  const percent = Math.round((score / total) * 100);

  const gradeTable = currentTest.grading;
  let level = gradeTable[0].level;
  for(const g of gradeTable){
    if(percent >= g.min) level = g.level;
  }

  const resultDiv = document.createElement('div');
  resultDiv.className = 'result';
  resultDiv.innerHTML = `
    <h3>Результат: ${escapeHtml(currentTest.title)}</h3>
    <p>Правильных ответов: <strong>${score}</strong> из ${total} (${percent}%)</p>
    <p>Интерпретация: <strong>${escapeHtml(level)}</strong></p>
    <details>
      <summary>Разбор вопросов</summary>
      <ol id="reviewList"></ol>
    </details>
    <div style="margin-top:1rem">
      <button id="retryBtn" class="btn ghost">Пройти ещё раз</button>
      <button id="backBtn" class="btn">Выбрать другой тест</button>
    </div>
  `;
  area.appendChild(resultDiv);

  const reviewList = document.getElementById('reviewList');
  currentTest.questions.forEach((q, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${escapeHtml(q.q)}</strong>
      <div>Правильный ответ: ${escapeHtml(q.options[q.a])}</div>`;
    reviewList.appendChild(li);
  });

  document.getElementById('retryBtn').addEventListener('click', () => {
    startTest(currentTest.id);
  });
  document.getElementById('backBtn').addEventListener('click', () => {
    navigateTo('tests');
    document.getElementById('testArea').innerHTML = '<div class="placeholder"><p>Выберите тест вверху, чтобы начать.</p></div>';
  });

  const rec = document.createElement('p');
  rec.style.marginTop = '0.8rem';
  rec.style.color = '#dbeafe';
  rec.innerHTML = generateRecommendation(currentTest.id, percent);
  area.appendChild(rec);

  resultDiv.tabIndex = -1;
  resultDiv.focus && resultDiv.focus();
}

function formatTime(sec){
  if(sec === undefined || sec === null) return '—';
  const m = Math.floor(sec/60).toString().padStart(2,'0');
  const s = (sec%60).toString().padStart(2,'0');
  return `${m}:${s}`;
}

function escapeHtml(s){
  if(s === undefined || s === null) return '';
  return String(s).replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

function generateRecommendation(testId, percent){
  if(testId === 'english'){
    if(percent >= 90) return 'Рекомендация: отлично. Рекомендуется пройти официальный тест для подтверждения уровня.';
    if(percent >= 60) return 'Рекомендация: хороший уровень - попрактикуйтесь в разговорной речи.';
    return 'Рекомендация: проработайте базовую грамматику и расширьте словарный запас.';
  }
  if(testId === 'prog'){
    if(percent >= 90) return 'Рекомендация: продолжайте решать сложные задачи, применяйте архитектурные паттерны.';
    if(percent >= 70) return 'Рекомендация: углубите знания алгоритмов и системного дизайна.';
    return 'Рекомендация: начните с базовых структур данных и практических задач.';
  }
  if(testId === 'school'){
    if(percent >= 70) return 'Рекомендация: высокий результат, продолжайте в том же духе.';
    if(percent >= 40) return 'Рекомендация: неплохо, повторите ключевые темы.';
    return 'Рекомендация: требуется проработка фундаментальных тем.';
  }
  return '';
}

window.addEventListener('beforeunload', () => {
  clearInterval(timerInterval);
});