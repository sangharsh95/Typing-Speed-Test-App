const API_URL = 'https://api.quotable.io/random';
const quoteDisplay = document.getElementById('quoteDisplay');
const quoteInput = document.getElementById('quoteInput');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const timerDisplay = document.getElementById('timer');
const accuracyDisplay = document.getElementById('accuracy');
const wpmDisplay = document.getElementById('wpm');
const highScoreDisplay = document.getElementById('highScore');
const difficultySelect = document.getElementById('difficulty');
const errorSound = document.getElementById('errorSound');
const toggleModeBtn = document.getElementById('toggleMode');

let startTime, interval, currentQuote = '', errorCount = 0, isStarted = false;

// Dark Mode Toggle
toggleModeBtn.onclick = () => {
  document.body.classList.toggle('dark');
  toggleModeBtn.textContent = document.body.classList.contains('dark') ? '☀️ Light Mode' : '🌙 Dark Mode';
};

// Load high score from localStorage
let highScore = localStorage.getItem('highScore') || 0;
highScoreDisplay.textContent = highScore;

// Fetch quote from API
async function getQuote(difficulty) {
  let minLength = 30, maxLength = 60;
  if (difficulty === 'easy') [minLength, maxLength] = [20, 40];
  else if (difficulty === 'hard') [minLength, maxLength] = [80, 120];

  const response = await fetch(`${API_URL}?minLength=${minLength}&maxLength=${maxLength}`);
  const data = await response.json();
  return data.content;
}

// Render quote
async function renderNewQuote() {
  const difficulty = difficultySelect.value;
  currentQuote = await getQuote(difficulty);
  quoteDisplay.innerHTML = '';
  currentQuote.split('').forEach(char => {
    const span = document.createElement('span');
    span.innerText = char;
    quoteDisplay.appendChild(span);
  });
  quoteInput.value = '';
}

// Timer
function startTimer() {
  timerDisplay.textContent = '0';
  startTime = new Date();
  interval = setInterval(() => {
    timerDisplay.textContent = getTimerTime();
  }, 1000);
}

function getTimerTime() {
  return Math.floor((new Date() - startTime) / 1000);
}

// Typing logic
quoteInput.addEventListener('input', () => {
  const quoteSpans = quoteDisplay.querySelectorAll('span');
  const inputChars = quoteInput.value.split('');
  errorCount = 0;

  quoteSpans.forEach((char, index) => {
    if (!inputChars[index]) {
      char.classList.remove('correct', 'incorrect');
    } else if (inputChars[index] === char.innerText) {
      char.classList.add('correct');
      char.classList.remove('incorrect');
    } else {
      char.classList.add('incorrect');
      char.classList.remove('correct');
      errorCount++;
      errorSound.play();
    }
  });

  // Check if done
  if (quoteInput.value === currentQuote) {
    clearInterval(interval);
    const timeTaken = getTimerTime();
    const wpm = Math.round((currentQuote.length / 5) / (timeTaken / 60));
    const accuracy = Math.round((currentQuote.length - errorCount) / currentQuote.length * 100);
    wpmDisplay.textContent = wpm;
    accuracyDisplay.textContent = accuracy;

    if (wpm > highScore) {
      highScore = wpm;
      localStorage.setItem('highScore', wpm);
      highScoreDisplay.textContent = wpm;
    }

    quoteInput.disabled = true;
  }
});

// Start
startBtn.onclick = async () => {
  if (isStarted) return;
  isStarted = true;
  await renderNewQuote();
  quoteInput.disabled = false;
  quoteInput.focus();
  startTimer();
};

// Restart
restartBtn.onclick = () => {
  clearInterval(interval);
  timerDisplay.textContent = '0';
  wpmDisplay.textContent = '0';
  accuracyDisplay.textContent = '0';
  quoteInput.value = '';
  quoteDisplay.innerHTML = 'Click "Start" to begin!';
  quoteInput.disabled = true;
  isStarted = false;
};
