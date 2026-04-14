// NumberGame.js
// Simple number clicking game logic

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('number-grid');
  const timerDisplay = document.getElementById('number-timer');
  const startBtn = document.getElementById('start-number-game');
  const resultDisplay = document.getElementById('result');
  const playerInput = document.getElementById('number-player-input');
  const playerNameInput = document.getElementById('number-player-name');
  const currentUserSpan = document.getElementById('number-current-user');
  const highscoreSpan = document.getElementById('number-highscore');

  let numbers = [];
  let timer = null;
  let timeLeft = 30;
  let nextNumber = 1;
  let playerName = '';
  let elapsedTime = 0;

  function getHighScore() {
    const hs = localStorage.getItem('number_highscore');
    return hs ? JSON.parse(hs) : null;
  }

  function setHighScore(name, time) {
    localStorage.setItem('number_highscore', JSON.stringify({ name, time }));
  }

  function updateHighScoreDisplay() {
    const hs = getHighScore();
    highscoreSpan.textContent = hs ? `Best: ${hs.name} (${hs.time}s)` : 'Best: N/A';
  }

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function createGrid() {
    grid.innerHTML = '';
    numbers = shuffle(Array.from({ length: 30 }, (_, i) => i + 1));
    // Create a 5x6 grid (5 rows, 6 columns)
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 6; col++) {
        const idx = row * 6 + col;
        const num = numbers[idx];
        const btn = document.createElement('button');
        btn.textContent = num;
        btn.className = 'number-btn';
        btn.onclick = () => handleNumberClick(num, btn);
        grid.appendChild(btn);
      }
    }
  }

  function handleNumberClick(num, btn) {
    if (num === nextNumber) {
      btn.disabled = true;
      btn.classList.add('clicked');
      nextNumber++;
      if (nextNumber > 30) {
        endGame(true);
      }
    }
  }

  function startGame() {
    playerName = playerNameInput.value.trim() || 'Player';
    currentUserSpan.textContent = `Player: ${playerName}`;
    playerInput.style.display = 'none';
    grid.style.display = 'grid';
    nextNumber = 1;
    timeLeft = 30;
    elapsedTime = 0;
    timerDisplay.textContent = 'Time: 30s';
    resultDisplay.textContent = '';
    updateHighScoreDisplay();
    createGrid();
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      timeLeft--;
      elapsedTime++;
      timerDisplay.textContent = `Time: ${timeLeft}s`;
      if (timeLeft <= 0) {
        endGame(false);
      }
    }, 1000);
  }

  function endGame(won) {
    clearInterval(timer);
    Array.from(grid.children).forEach(btn => btn.disabled = true);
    if (won) {
      const timeTaken = elapsedTime;
      const hs = getHighScore();
      let msg = `🎉 Well done, ${playerName}! Finished in ${timeTaken}s!`;
      if (!hs || timeTaken < hs.time) {
        setHighScore(playerName, timeTaken);
        msg += ' 🏆 New Best Time!';
      }
      resultDisplay.textContent = msg;
      updateHighScoreDisplay();
    } else {
      resultDisplay.textContent = `⏰ Time Up, ${playerName}! Try Again.`;
    }
    setTimeout(() => {
      grid.style.display = 'none';
      playerInput.style.display = 'flex';
      currentUserSpan.textContent = '';
    }, 2500);
  }

  updateHighScoreDisplay();
  startBtn.onclick = startGame;
});
