// ===== DOM =====
const gameArea = document.getElementById("gameArea");
const beetle = document.getElementById("beetle");
const santa = document.getElementById("santa");

const scoreHud = document.getElementById("scoreHud");
const scoreText = document.getElementById("score");

const clearMessage = document.getElementById("clearMessage");
const resultText = document.getElementById("resultText");
const restartBtn = document.getElementById("restartBtn");
const helpBtn = document.getElementById("helpBtn");

const startScreen = document.getElementById("startScreen");
const startBtn = document.getElementById("startBtn");

// ===== Const =====
const GAME_W = 550;
const GAME_H = 650;
const CHAR_SIZE = 96;
const GIFT_PAD = 60;

// ===== State =====
let beetleX = 230;
let score = 0;
let gameClear = false;
let gameStarted = false;
let endType = null; // "fail" | "clear"
let leftPressed = false;
let rightPressed = false;

// Santa movement
let santaX = 0;
let santaDirection = 1;

// ===== Audio =====
const helpMusic = new Audio("Oki.mp3");
helpMusic.loop = true;
helpMusic.volume = 0.5;

const startSfx = new Audio("start.mp3");
startSfx.volume = 0.7;

const explosionSfx = new Audio("boom.mp3");
explosionSfx.volume = 0.8;

const getSfx = new Audio("get.mp3");
getSfx.volume = 0.6;

const clearSfx = new Audio("clear.mp3");
clearSfx.volume = 0.8;

const gameOverSfx = new Audio("gameover.mp3");
gameOverSfx.volume = 0.7;

const bgm = new Audio("bgm.mp3");
bgm.loop = true;
bgm.volume = 0.35;

function preloadImages(urls) {
  urls.forEach((url) => {
    const img = new Image();
    img.src = url;
  });
}

preloadImages([
  "beetle_left.png",
  "beetle_right.png",
  "santa.gif",
  "bg_play.png",
  "bg_start.png",
]);


// ===== Helpers =====
function spawnExplosion(x, y) {
  const boom = document.createElement("div");
  boom.className = "explosion";
  boom.textContent = "💥";
  boom.style.left = x + "px";
  boom.style.top = y + "px";
  gameArea.appendChild(boom);
  setTimeout(() => boom.remove(), 500);
}

function stopHelpMusic() {
  helpMusic.pause();
  helpMusic.currentTime = 0;
}

function setBeetleDefault() {
  beetle.style.backgroundImage = 'url("beetle_right.png")';
  beetle.style.left = beetleX + "px";
  beetle.style.display = "block";
}

function hideEndUI() {
  clearMessage.style.display = "none";
  restartBtn.style.display = "none";
  helpBtn.style.display = "none";
  resultText.innerHTML = "";
}

function resetInput() {
  leftPressed = false;
  rightPressed = false;
}

window.addEventListener("blur", resetInput);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) resetInput();
});


// ===== Game loops =====
let beetleTimer = null;
let santaTimer = null;
let giftTimer = null;

function startGameLoops() {
  stopGameLoops(); // 중복 방지
  beetleTimer = setInterval(moveBeetle, 16);
  santaTimer = setInterval(moveSanta, 20);
  giftTimer = setInterval(createGift, 300);
}

function stopGameLoops() {
  if (beetleTimer) clearInterval(beetleTimer);
  if (santaTimer) clearInterval(santaTimer);
  if (giftTimer) clearInterval(giftTimer);
  beetleTimer = santaTimer = giftTimer = null;
}

// ===== Screens =====
function goToHelpScreen() {
  stopGameLoops();

  // 음악 정리
  bgm.pause(); bgm.currentTime = 0;
  clearSfx.pause(); clearSfx.currentTime = 0;
  gameOverSfx.pause(); gameOverSfx.currentTime = 0;
  explosionSfx.pause(); explosionSfx.currentTime = 0;
  getSfx.pause(); getSfx.currentTime = 0;

  // 아이템 제거
  document.querySelectorAll(".gift, .bomb").forEach(el => el.remove());

  // UI
  hideEndUI();
  scoreHud.style.display = "none";
  santa.style.display = "block";

  // 상태 초기화
  score = 0;
  scoreText.textContent = score;

  beetleX = 230;
  gameClear = false;
  gameStarted = false;
  endType = null;

  santaX = 0;
  santaDirection = 1;
  santa.style.left = "0px";

  setBeetleDefault();

  // 시작 화면 표시 + 음악
  startScreen.style.display = "flex";
  helpMusic.currentTime = 0;
  helpMusic.play().catch(() => {});
}

function restartGame() {
  stopGameLoops();
  document.querySelectorAll(".gift, .bomb").forEach(el => el.remove());

  score = 0;
  scoreText.textContent = score;

  beetleX = 230;
  gameClear = false;
  gameStarted = true;
  endType = null;

  santaX = 0;
  santaDirection = 1;
  santa.style.display = "block";
  santa.style.left = "0px";

  setBeetleDefault();
  hideEndUI();

  clearSfx.pause(); clearSfx.currentTime = 0;
  gameOverSfx.pause(); gameOverSfx.currentTime = 0;

  bgm.currentTime = 0;
  bgm.play().catch(() => {});
  startGameLoops();
}

// ===== Input (PC) =====
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") leftPressed = true;
  if (e.key === "ArrowRight") rightPressed = true;

  if (e.code === "Space" && gameClear) {
    if (endType === "clear") goToHelpScreen();
    if (endType === "fail") restartGame();
  }
});

document.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft") leftPressed = false;
  if (e.key === "ArrowRight") rightPressed = false;
});

// ===== Buttons =====
helpBtn.addEventListener("click", goToHelpScreen);

restartBtn.addEventListener("click", () => {
  if (endType === "clear") goToHelpScreen();
  else restartGame();
});

// ===== Start button =====
startBtn.addEventListener("click", async () => {
  setBeetleDefault();
  scoreHud.style.display = "block";
  santa.style.display = "block";

  startSfx.currentTime = 0;
  startSfx.play().catch(()=>{});

  try { await helpMusic.play(); } catch (e) {}

  gameStarted = true;
  gameClear = false;
  endType = null;

  startScreen.style.display = "none";
  hideEndUI();
  stopHelpMusic();

  bgm.currentTime = 0;
  try { await bgm.play(); } catch (e) {}

  startGameLoops();
});

// 자동재생 시도(막히면 무시)
window.addEventListener("load", () => {
  if (gameStarted) return;
  helpMusic.currentTime = 0;
  helpMusic.play().catch(() => {});
});
document.addEventListener("pointerdown", () => {
  if (gameStarted) return;
  helpMusic.currentTime = 0;
  helpMusic.play().catch(() => {});
}, { once: true });

// ===== Game logic =====
function moveBeetle() {
  if (!gameStarted || gameClear) return;

  if (leftPressed && beetleX > 0) {
    beetleX -= 12;
    beetle.style.backgroundImage = 'url("beetle_left.png")';
  }
  if (rightPressed && beetleX < GAME_W - CHAR_SIZE) {
    beetleX += 12;
    beetle.style.backgroundImage = 'url("beetle_right.png")';
  }

  beetle.style.left = beetleX + "px";
}

function moveSanta() {
  if (!gameStarted || gameClear) return;

  const santaW = santa.getBoundingClientRect().width;
  santaX += santaDirection * 4;

  if (santaX <= 0) {
    santaX = 0;
    santaDirection = 1;
  } else if (santaX >= GAME_W - santaW) {
    santaX = GAME_W - santaW;
    santaDirection = -1;
  }

  santa.style.left = santaX + "px";
}

function endFail(itemX, y, item) {
  gameClear = true;
  stopGameLoops();

  bgm.pause(); bgm.currentTime = 0;

  explosionSfx.currentTime = 0;
  explosionSfx.play().catch(()=>{});
  const itemRect = item.getBoundingClientRect();
  const gameRect = gameArea.getBoundingClientRect();

  const explodeX =
    itemRect.left - gameRect.left + itemRect.width / 2;
  const explodeY =
    itemRect.top - gameRect.top + itemRect.height / 2;

  spawnExplosion(explodeX, explodeY);

  gameOverSfx.currentTime = 0;
  gameOverSfx.play().catch(()=>{});

  clearMessage.style.display = "flex";
  santa.style.display = "none";

  endType = "fail";

  restartBtn.textContent = "재도전";
  restartBtn.style.display = "inline-block";

  helpBtn.textContent = "징글벨";
  helpBtn.style.display = "inline-block";

  resultText.innerHTML =
    "<span class='fail-title'>💥 울면 안돼! 💥</span><br><br>" +
    "<span class='fail-guide'>스페이스바 또는 재도전 버튼을 누르세요</span>";
}

function endClear() {
  gameClear = true;
  stopGameLoops();

  bgm.pause(); bgm.currentTime = 0;

  clearSfx.currentTime = 0;
  clearSfx.play().catch(()=>{});

  endType = "clear";

  clearMessage.style.display = "flex";
  santa.style.display = "none";

  restartBtn.style.display = "none";
  helpBtn.textContent = "징글벨";
  helpBtn.style.display = "inline-block";

  resultText.innerHTML =
    "<span class='clear-title'>🎉 클리어 🎉</span><br><br>" +
    "<span class='clear-msg'>🎅 잘했어요. 행운이 찾아올거에요! 🎅</span>";
}

function createGift() {
  if (!gameStarted || gameClear) return;
  if (document.querySelectorAll(".gift, .bomb").length > 3) return;

  const item = document.createElement("div");
  const isBomb = Math.random() < 0.35;

  item.className = isBomb ? "bomb" : "gift";
  item.textContent = isBomb ? "💣" : "🎁";

  item.style.left = Math.random() * (GAME_W - GIFT_PAD) + "px";
  item.style.top = "0px";
  gameArea.appendChild(item);

  let y = 0;

  const fall = setInterval(() => {
    if (gameClear) {
      item.remove();
      clearInterval(fall);
      return;
    }

    y += 20;
    item.style.top = y + "px";

const itemX = parseFloat(item.style.left);

const hit =
  y > GAME_H - 140 &&
  y < GAME_H - 40 &&
  itemX > beetleX - 30 &&
  itemX < beetleX + CHAR_SIZE + 10;


    if (hit) {
      if (isBomb) {
      endFail(itemX, y, item);   // ✅ 먼저 폭발 (DOM 살아있을 때)
      item.remove();
      clearInterval(fall);
      return;
    }
  
      item.remove();
      clearInterval(fall);
 

      score++;
      scoreText.textContent = score;

      getSfx.currentTime = 0;
      getSfx.play().catch(()=>{});

      if (score >= 100) endClear();
      return;
    }

    if (y > GAME_H) {
      item.remove();
      clearInterval(fall);
    }
  }, 30);
}

// 초기 화면
hideEndUI();
scoreHud.style.display = "none";
startScreen.style.display = "flex";
setBeetleDefault();
santa.style.left = "0px";


