const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const turnEl = document.getElementById('turn');
const restartBtn = document.getElementById('restart');
const resetScoresBtn = document.getElementById('resetScores');
const scoreXEl = document.getElementById('scoreX');
const scoreOEl = document.getElementById('scoreO');

let boardState = Array(9).fill('');
let currentPlayer = 'X';
let running = true;
let scores = { X: 0, O: 0 };

// combinaciones ganadoras (indices)
const winPatterns = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function createBoard(){
  boardEl.innerHTML = '';
  for(let i=0;i<9;i++){
    const cell = document.createElement('button');
    cell.className = 'cell';
    cell.setAttribute('data-index', i);
    cell.setAttribute('aria-label', `Casilla ${i+1}`);
    cell.addEventListener('click', handleCellClick);
    boardEl.appendChild(cell);
  }
}

function handleCellClick(e){
  if(!running) return;
  const idx = Number(e.currentTarget.dataset.index);
  if(boardState[idx] !== '') return; // ocupada

  boardState[idx] = currentPlayer;
  e.currentTarget.textContent = currentPlayer;
  e.currentTarget.classList.add(currentPlayer === 'X' ? 'x' : 'o');

  const winner = checkWinner();
  if(winner){
    endGame(winner);
    return;
  }

  if(boardState.every(cell => cell !== '')){
    endGame(null); // empate
    return;
  }

  // cambiar turno
  currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
  turnEl.textContent = currentPlayer;
}

function checkWinner(){
  for(const pattern of winPatterns){
    const [a,b,c] = pattern;
    if(boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]){
      return { player: boardState[a], pattern };
    }
  }
  return null;
}

function endGame(result){
  running = false;
  if(result === null){
    statusEl.innerHTML = '<span style="color:var(--muted)">Empate 🤝</span>';
    // breve animación: parpadeo
    flashBoard();
    return;
  }

  // destacar las casillas ganadoras
  const { pattern, player } = result;
  pattern.forEach(i => {
    const cell = boardEl.querySelector(`[data-index="${i}"]`);
    if(cell) cell.classList.add('winner');
  });

  scores[player]++;
  updateScores();
  statusEl.innerHTML = `Ganador: <strong>${player}</strong> 🎉`;
}

function flashBoard(){
  boardEl.animate([
    { transform: 'scale(1)' },
    { transform: 'scale(1.02)' },
    { transform: 'scale(1)' }
  ], { duration: 450, iterations: 1 });
}

function updateScores(){
  scoreXEl.textContent = scores.X;
  scoreOEl.textContent = scores.O;
}

function resetBoard(){
  boardState = Array(9).fill('');
  currentPlayer = 'X';
  running = true;
  turnEl.textContent = currentPlayer;
  statusEl.innerHTML = 'Turno: <strong id="turn">X</strong>';
  // recrear casillas para limpiar clases
  createBoard();
}

function restartGame(){
  resetBoard();
}

function resetScores(){
  scores = { X:0, O:0 };
  updateScores();
  restartGame();
}

// atajos de teclado
window.addEventListener('keydown', e => {
  if(e.key === 'r' || e.key === 'R') restartGame();
  if(e.key === 's' || e.key === 'S') resetScores();
});

// inicialización
createBoard();
updateScores();
restartBtn.addEventListener('click', restartGame);
resetScoresBtn.addEventListener('click', resetScores);

// Exponer una pequeña función para que el usuario pueda reiniciar desde consola
window.__triqui = { restart: restartGame, resetScores };
