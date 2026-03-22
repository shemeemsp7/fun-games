
const board = document.getElementById('game-board');
const restartBtn = document.getElementById('restart');
const scoreSpan = document.getElementById('score');
const highscoreSpan = document.getElementById('highscore');
const timerSpan = document.getElementById('timer');
const currentUserSpan = document.getElementById('current-user');
const playerInputDiv = document.getElementById('player-input');
const playerNameInput = document.getElementById('player-name');
const startGameBtn = document.getElementById('start-game');

const icons = ['🍎','🍌','🍇','🍒','🍉','🍋','🍓','🍍'];
let cards = [];
let flipped = [];
let matched = [];
let clicks = 0;
let playerName = '';
let timer = null;
let timeLeft = 30;
let gameActive = false;

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}


function updateScore() {
    scoreSpan.textContent = `Clicks: ${clicks}`;
    currentUserSpan.textContent = playerName ? `User: ${playerName}` : '';
}


function updateTimer() {
    timerSpan.textContent = `Time: ${timeLeft}s`;
}

function startTimer() {
    clearInterval(timer);
    timeLeft = 30;
    updateTimer();
    timer = setInterval(() => {
        timeLeft--;
        updateTimer();
        if (timeLeft <= 0) {
            clearInterval(timer);
            gameActive = false;
            setTimeout(() => {
                alert(`Time's up, ${playerName}! You lost. Try again!`);
                endGame();
            }, 100);
        }
    }, 1000);
}

function endGame() {
    board.style.display = 'none';
    restartBtn.style.display = 'none';
    playerInputDiv.style.display = 'flex';
    gameActive = false;
    clearInterval(timer);
    updateTimer();
}

function getHighScore() {
    const hs = localStorage.getItem('memory_highscore');
    return hs ? JSON.parse(hs) : null;
}

function setHighScore(name, score) {
    localStorage.setItem('memory_highscore', JSON.stringify({ name, score }));
}

function updateHighScoreDisplay() {
    const hs = getHighScore();
    if (hs) {
        highscoreSpan.textContent = `Best: ${hs.name} (${hs.score} clicks)`;
    } else {
        highscoreSpan.textContent = 'Best: N/A';
    }
}

function createBoard() {
    board.innerHTML = '';
    matched = [];
    flipped = [];
    clicks = 0;
    updateScore();
    cards = shuffle([...icons, ...icons]).map((icon, idx) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.icon = icon;
        card.dataset.index = idx;
        card.addEventListener('click', () => flipCard(card));
        board.appendChild(card);
        return card;
    });
    gameActive = true;
    startTimer();
}

function flipCard(card) {
    if (!gameActive) return;
    if (flipped.length === 2 || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    card.classList.add('flipped');
    card.textContent = card.dataset.icon;
    flipped.push(card);
    clicks++;
    updateScore();
    if (flipped.length === 2) {
        setTimeout(checkMatch, 700);
    }
}

function checkMatch() {
    const [card1, card2] = flipped;
    if (card1.dataset.icon === card2.dataset.icon) {
        card1.classList.add('matched');
        card2.classList.add('matched');
        matched.push(card1, card2);
        if (matched.length === cards.length) {
            gameActive = false;
            clearInterval(timer);
            setTimeout(() => {
                let hs = getHighScore();
                let msg = `Congratulations, ${playerName}! You matched all the cards in ${clicks} clicks!`;
                if (!hs || clicks < hs.score) {
                    setHighScore(playerName, clicks);
                    msg += '\nNew High Score!';
                }
                updateHighScoreDisplay();
                alert(msg);
                endGame();
            }, 300);
        }
    } else {
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');
        card1.textContent = '';
        card2.textContent = '';
    }
    flipped = [];
}

restartBtn.addEventListener('click', () => {
    createBoard();
    restartBtn.style.display = 'inline-block';
    board.style.display = 'grid';
    playerInputDiv.style.display = 'none';
    gameActive = true;
});

startGameBtn.addEventListener('click', () => {
    playerName = playerNameInput.value.trim() || 'Player';
    createBoard();
    restartBtn.style.display = 'inline-block';
    board.style.display = 'grid';
    playerInputDiv.style.display = 'none';
    updateHighScoreDisplay();
    gameActive = true;
    updateScore();
});

// On page load, show input, hide board and restart
window.addEventListener('DOMContentLoaded', () => {
    playerInputDiv.style.display = 'flex';
    board.style.display = 'none';
    restartBtn.style.display = 'none';
    updateHighScoreDisplay();
    updateTimer();
    currentUserSpan.textContent = '';
});
