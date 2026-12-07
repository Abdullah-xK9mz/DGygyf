/* ============================================================
   لعبة إكس أو — JS/game-xo.js
   1) الإعدادات وحالة اللعبة
   2) بداية الجولة
   3) لعب حركة وفحص الفوز
   4) حركة الكمبيوتر
   5) شاشة نهاية الجولة
   ============================================================ */

/* ---------- 1) الإعدادات وحالة اللعبة ---------- */

// كل الاحتمالات اللي تفوز في شبكة 3×3
const oxWinPatterns = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],   // صفوف
  [0, 3, 6], [1, 4, 7], [2, 5, 8],   // أعمدة
  [0, 4, 8], [2, 4, 6]               // أقطار
];

let oxBoard = Array(9).fill(null);
let oxCurrentTurn = 'X';
let oxActive = true;
let oxScores = { X: 0, O: 0 };

// عناصر الصفحة
const oxGridEl = document.getElementById('ox-grid');
const oxModeEl = document.getElementById('ox-mode');
const oxOverlayEl = document.getElementById('ox-winOverlay');
const oxWinTitleEl = document.getElementById('ox-winTitle');

/* ---------- 2) بداية الجولة ---------- */
function resetOxGame() {
  oxBoard = Array(9).fill(null);
  oxCurrentTurn = 'X';
  oxActive = true;

  oxGridEl.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'ox-cell';
    cell.addEventListener('click', () => handleOxCellClick(i));
    oxGridEl.appendChild(cell);
  }

  oxOverlayEl.style.display = 'none';
}

/* ---------- 3) لعب حركة وفحص الفوز ---------- */
function handleOxCellClick(index) {
  if (!oxActive || oxBoard[index]) return;

  makeOxMove(index, oxCurrentTurn);

  const mode = oxModeEl.value;
  if (oxActive && mode.startsWith('ai') && oxCurrentTurn === 'O') {
    setTimeout(makeAIMove, 300);
  }
}

function makeOxMove(index, player) {
  oxBoard[index] = player;
  const cells = oxGridEl.children;
  cells[index].innerText = player;
  cells[index].classList.add(player.toLowerCase());

  const winCombo = checkOxWin(player);

  if (winCombo) {
    // في فائز
    oxActive = false;
    winCombo.forEach(i => cells[i].classList.add('win'));
    oxScores[player]++;
    document.getElementById('ox-score-' + player.toLowerCase()).innerText = oxScores[player];
    setTimeout(() => showOxWinner(player === 'X' ? 'اللاعب X فاز باللقب! 🏆' : 'اللاعب O فاز بالجولة! 🤖'), 500);

  } else if (oxBoard.every(c => c !== null)) {
    // تعادل
    oxActive = false;
    setTimeout(() => showOxWinner('تعادل عادل! 🤝'), 400);

  } else {
    oxCurrentTurn = oxCurrentTurn === 'X' ? 'O' : 'X';
  }
}

function checkOxWin(player) {
  return oxWinPatterns.find(p => p.every(i => oxBoard[i] === player));
}

/* ---------- 4) حركة الكمبيوتر ---------- */
function makeAIMove() {
  const mode = oxModeEl.value;
  const emptyIndices = oxBoard.map((v, i) => v === null ? i : null).filter(v => v !== null);
  if (emptyIndices.length === 0) return;

  let move;
  if (mode === 'ai-easy') {
    // سهل: حركة عشوائية
    move = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  } else {
    // ذكي: يكمّل فوز، وإلا يقفل على اللاعب، وإلا ياخد النص، وإلا عشوائي
    move = findBestOxMove('O') ?? findBestOxMove('X') ??
           (oxBoard[4] === null ? 4 : emptyIndices[Math.floor(Math.random() * emptyIndices.length)]);
  }
  makeOxMove(move, 'O');
}

// بيدور على صف/عمود/قطر فيه اتنين لنفس اللاعب وفيه خانة فاضية
function findBestOxMove(player) {
  for (let combo of oxWinPatterns) {
    const pCount = combo.filter(i => oxBoard[i] === player).length;
    const nullIdx = combo.find(i => oxBoard[i] === null);
    if (pCount === 2 && nullIdx !== undefined) return nullIdx;
  }
  return null;
}

/* ---------- 5) شاشة نهاية الجولة ---------- */
function showOxWinner(msg) {
  oxWinTitleEl.innerText = msg;
  oxOverlayEl.style.display = 'flex';
}

/* ---------- تشغيل الأحداث ---------- */
document.getElementById('ox-reset-btn').addEventListener('click', resetOxGame);
document.getElementById('ox-win-btn').addEventListener('click', resetOxGame);
oxModeEl.addEventListener('change', resetOxGame);

// أول تشغيل عند فتح الصفحة
resetOxGame();
