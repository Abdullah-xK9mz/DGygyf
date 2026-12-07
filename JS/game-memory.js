/* ============================================================
   لعبة كروت الذاكرة — JS/game-memory.js
   1) الإعدادات وحالة اللعبة
   2) بداية/إعادة اللعبة
   3) قلب الكارت ومقارنة الزوج
   4) شاشة الفوز
   ============================================================ */

/* ---------- 1) الإعدادات وحالة اللعبة ---------- */

// الإيموجي المتاح للعب (كل إيموجي بيظهر مرتين)
const memAllEmojis = ['🐱', '🎮', '🚀', '🔥', '💎', '👻', '👑', '🦁', '🦊', '🍕',
                      '🍔', '🎨', '⚽', '🎸', '🪐', '🦄', '🍿', '🎬', '⚡', '🤖'];

// مدة ظهور الكارتين الغلط قبل ما يتقلبوا (نفس القيمة القديمة)
const memMismatchDelay = 800;

// حالة اللعبة
let memCards = [];
let memFlipped = [];
let memMatched = 0;
let memMoves = 0;
let memLock = false;
let memTarget = 10;

// عناصر الصفحة
const memGridEl = document.getElementById('mem-grid');
const memMovesEl = document.getElementById('mem-moves');
const memMatchesEl = document.getElementById('mem-matches');
const memTotalEl = document.getElementById('mem-total');
const memDifficultyEl = document.getElementById('mem-difficulty');
const memOverlayEl = document.getElementById('mem-winOverlay');
const memWinDescEl = document.getElementById('mem-winDesc');

/* ---------- 2) بداية/إعادة اللعبة ---------- */
function resetMemGame() {
  const level = memDifficultyEl.value;
  let rows = 4, cols = 5;
  if (level === 'medium') { rows = 5; cols = 6; }
  if (level === 'hard') { rows = 6; cols = 6; }

  memTarget = (rows * cols) / 2;
  memTotalEl.innerText = memTarget;
  memGridEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

  // نختار إيموجي بعدد الأزواج المطلوبة، وكل واحد بيتكرر مرتين
  const selected = memAllEmojis.slice(0, memTarget);
  memCards = [...selected, ...selected].sort(() => Math.random() - 0.5);

  memGridEl.innerHTML = '';
  memFlipped = [];
  memMatched = 0;
  memMoves = 0;
  memLock = false;
  memMovesEl.innerText = '0';
  memMatchesEl.innerText = '0';

  // نعمل الكروت مرة واحدة
  memCards.forEach((emoji) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('data-emoji', emoji);
    card.innerHTML = '<div class="card-face card-back"></div><div class="card-face card-front">' + emoji + '</div>';
    card.addEventListener('click', flipMemCard);
    memGridEl.appendChild(card);
  });
}

/* ---------- 3) قلب الكارت ومقارنة الزوج ---------- */
function flipMemCard() {
  if (memLock || this === memFlipped[0] || this.classList.contains('matched')) return;

  this.classList.add('flipped');
  memFlipped.push(this);

  if (memFlipped.length === 2) {
    memMoves++;
    memMovesEl.innerText = memMoves;

    const firstCard = memFlipped[0];
    const secondCard = memFlipped[1];

    if (firstCard.getAttribute('data-emoji') === secondCard.getAttribute('data-emoji')) {
      // زوج صح
      firstCard.classList.add('matched');
      secondCard.classList.add('matched');
      memMatched++;
      memMatchesEl.innerText = memMatched;
      memFlipped = [];

      if (memMatched === memTarget) {
        setTimeout(() => {
          memWinDescEl.innerHTML = 'خلصت المستوى في <b>' + memMoves + '</b> محاولة!';
          memOverlayEl.style.display = 'flex';
        }, 400);
      }
    } else {
      // زوج غلط — نقفلهم شوية وبعدين نقلبهم
      memLock = true;
      setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        memFlipped = [];
        memLock = false;
      }, memMismatchDelay);
    }
  }
}

/* ---------- 4) شاشة الفوز ---------- */
function closeMemWin() {
  memOverlayEl.style.display = 'none';
  resetMemGame();
}

/* ---------- تشغيل الأحداث ---------- */
document.getElementById('mem-reset-btn').addEventListener('click', resetMemGame);
document.getElementById('mem-win-btn').addEventListener('click', closeMemWin);
memDifficultyEl.addEventListener('change', resetMemGame);

// أول تشغيل للعبة عند فتح الصفحة
resetMemGame();
