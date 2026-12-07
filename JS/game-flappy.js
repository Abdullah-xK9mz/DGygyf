/* ============================================================
   لعبة Flappy Bird — JS/game-flappy.js
   1) الإعدادات وحالة اللعبة
   2) بداية اللعبة والطيران
   3) إنشاء المواسير
   4) الحركة والتصادم والسكور
   5) نهاية اللعبة والتوقف المؤقت
   ============================================================ */

/* ---------- 1) الإعدادات وحالة اللعبة ---------- */
let flappyActive = false;
let flappyLoop = null;
let flappyPipesTimeout = null;

let flappyY = 200;          // مكان العصفور من فوق
let flappyVelocity = 0;     // سرعة العصفور الحالية
let flappyScore = 0;

let flappyPipes = [];       // كل المواسير الموجودة على الشاشة
let flappySpeed = 3.0;      // سرعة زحف المواسير
let flappyGap = 165;        // الفتحة بين الماسورة اللي فوق واللي تحت

const flappyGravity = 0.35;  // الجاذبية
const flappyJump = -6.5;     // قوة الطيران

// عناصر الصفحة
const flappyBird = document.getElementById('flappy-bird');
const flappyContainer = document.getElementById('flappy-container');
const flappyScoreEl = document.getElementById('flappy-score-val');
const flappyMsgScreen = document.getElementById('flappy-msg-screen');
const flappyMsgTitle = document.getElementById('flappy-msg-title');
const flappyMsgDesc = document.getElementById('flappy-msg-desc');
const flappyStartBtn = document.getElementById('flappy-start-btn');
const flappyPauseOverlay = document.getElementById('flappy-pauseOverlay');

/* ---------- 2) بداية اللعبة والطيران ---------- */
function startFlappyGame() {
  const h = flappyContainer.clientHeight;

  flappyY = h / 3;
  flappyVelocity = 0;
  flappyScore = 0;
  flappyScoreEl.innerText = '0';

  flappyMsgScreen.style.display = 'none';
  flappyPauseOverlay.style.display = 'none';

  // نمسح أي مواسير قديمة
  flappyPipes.forEach(p => p.el.remove());
  flappyPipes = [];

  flappyActive = true;

  clearInterval(flappyLoop);
  clearTimeout(flappyPipesTimeout);
  flappyLoop = setInterval(updateFlappy, 20);
  flappyPipesTimeout = setTimeout(createFlappyPipe, 300);
}

function flappyDoJump() {
  if (!flappyActive) return;
  flappyVelocity = flappyJump;
  flappyBird.style.transform = 'rotate(-25deg)';
}

/* ---------- 3) إنشاء المواسير ---------- */
function createFlappyPipe() {
  if (!flappyActive) return;

  const h = flappyContainer.clientHeight;
  const w = flappyContainer.clientWidth;

  // مكان الفتحة عشوائي
  const topH = Math.floor(Math.random() * (h - flappyGap - 120)) + 60;
  const botH = h - flappyGap - topH;

  const tPipe = document.createElement('div');
  tPipe.className = 'flappy-pipe';
  tPipe.style.height = topH + 'px';
  tPipe.style.top = '0px';
  tPipe.style.left = w + 'px';

  const bPipe = document.createElement('div');
  bPipe.className = 'flappy-pipe';
  bPipe.style.height = botH + 'px';
  bPipe.style.bottom = '0px';
  bPipe.style.left = w + 'px';

  flappyContainer.appendChild(tPipe);
  flappyContainer.appendChild(bPipe);

  flappyPipes.push(
    { el: tPipe, x: w, type: 'top', passed: false },
    { el: bPipe, x: w, type: 'bot', passed: false }
  );

  flappyPipesTimeout = setTimeout(createFlappyPipe, 1600);
}

/* ---------- 4) الحركة والتصادم والسكور ---------- */
function updateFlappy() {
  const h = flappyContainer.clientHeight;

  // الجاذبية
  flappyVelocity += flappyGravity;
  flappyY += flappyVelocity;
  flappyBird.style.top = flappyY + 'px';
  if (flappyVelocity > 3) flappyBird.style.transform = 'rotate(35deg)';

  // خبط في الأرض أو السقف
  if (flappyY < 0 || flappyY > h - 30) { endFlappy(); return; }

  const bL = flappyBird.offsetLeft;

  for (let i = flappyPipes.length - 1; i >= 0; i--) {
    let p = flappyPipes[i];
    p.x -= flappySpeed;
    p.el.style.left = p.x + 'px';

    // التصادم مع الماسورة
    if (p.x < (bL + 38) && (p.x + 65) > bL &&
        ((p.type === 'top' && flappyY < parseInt(p.el.style.height)) ||
         (p.type === 'bot' && flappyY + 30 > (h - parseInt(p.el.style.height))))) {
      endFlappy();
      return;
    }

    // عدّ السكور لما نعدي الماسورة
    if (p.type === 'top' && !p.passed && (p.x + 65) < bL) {
      p.passed = true;
      flappyScore++;
      flappyScoreEl.innerText = flappyScore;
    }

    // نشيل المواسير اللي خرجت من الشاشة
    if (p.x < -70) {
      p.el.remove();
      flappyPipes.splice(i, 1);
    }
  }
}

/* ---------- 5) نهاية اللعبة والتوقف المؤقت ---------- */
function endFlappy() {
  flappyActive = false;
  clearInterval(flappyLoop);
  clearTimeout(flappyPipesTimeout);

  flappyMsgTitle.innerText = 'جيم أوفر! 💥';
  flappyMsgDesc.innerHTML = 'السكور بتاعك: <b>' + flappyScore + '</b>';
  flappyStartBtn.innerText = 'إعادة المحاولة 🔄';
  flappyMsgScreen.style.display = 'flex';
}

function stopFlappyLoop() {
  flappyActive = false;
  clearInterval(flappyLoop);
  clearTimeout(flappyPipesTimeout);
}

/* ---------- تشغيل الأحداث ---------- */

// زرار البداية
flappyStartBtn.addEventListener('click', startFlappyGame);

// زرار التوقف
document.getElementById('flappy-pause-btn').addEventListener('click', () => {
  if (!flappyActive) return;
  flappyActive = false;
  clearInterval(flappyLoop);
  clearTimeout(flappyPipesTimeout);
  flappyPauseOverlay.style.display = 'flex';
});

// زرار الاستمرار
document.getElementById('flappy-resume-btn').addEventListener('click', () => {
  flappyActive = true;
  flappyPauseOverlay.style.display = 'none';
  flappyLoop = setInterval(updateFlappy, 20);
  flappyPipesTimeout = setTimeout(createFlappyPipe, 1200);
});

// الطيران باللمس أو بالماوس
flappyContainer.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('button')) flappyDoJump();
});

// الطيران بمسطرة الكيبورد
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    flappyDoJump();
  }
});
