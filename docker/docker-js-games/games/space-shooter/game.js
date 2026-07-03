const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const lifeEl = document.getElementById("life");
const startBtn = document.getElementById("startBtn");
const playerNameInput = document.getElementById("playerName");
const scoresEl = document.getElementById("scores");

let player;
let bullets;
let enemies;
let keys;
let score;
let life;
let gameRunning;
let enemyTimer;
let animationId;

function initGame() {
  player = {
    x: canvas.width / 2 - 20,
    y: canvas.height - 70,
    w: 40,
    h: 40,
    speed: 6,
  };

  bullets = [];
  enemies = [];
  keys = {};
  score = 0;
  life = 3;
  gameRunning = true;
  enemyTimer = 0;

  scoreEl.textContent = score;
  lifeEl.textContent = life;

  cancelAnimationFrame(animationId);
  gameLoop();
}

function drawPlayer() {
  ctx.fillStyle = "#66fcf1";
  ctx.beginPath();
  ctx.moveTo(player.x + player.w / 2, player.y);
  ctx.lineTo(player.x, player.y + player.h);
  ctx.lineTo(player.x + player.w, player.y + player.h);
  ctx.closePath();
  ctx.fill();
}

function drawBullets() {
  ctx.fillStyle = "#f1fa8c";

  bullets.forEach((bullet) => {
    ctx.fillRect(bullet.x, bullet.y, bullet.w, bullet.h);
  });
}

function drawEnemies() {
  ctx.fillStyle = "#ff5555";

  enemies.forEach((enemy) => {
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
  });
}

function updatePlayer() {
  if (keys.ArrowLeft || keys.a) {
    player.x -= player.speed;
  }

  if (keys.ArrowRight || keys.d) {
    player.x += player.speed;
  }

  player.x = Math.max(0, Math.min(canvas.width - player.w, player.x));
}

function updateBullets() {
  bullets.forEach((bullet) => {
    bullet.y -= bullet.speed;
  });

  bullets = bullets.filter((bullet) => bullet.y + bullet.h > 0);
}

function updateEnemies() {
  enemyTimer++;

  if (enemyTimer > 35) {
    enemies.push({
      x: Math.random() * (canvas.width - 34),
      y: -40,
      w: 34,
      h: 34,
      speed: 2 + Math.random() * 2,
    });

    enemyTimer = 0;
  }

  enemies.forEach((enemy) => {
    enemy.y += enemy.speed;
  });

  enemies = enemies.filter((enemy) => {
    if (enemy.y > canvas.height) {
      life--;
      lifeEl.textContent = life;
      return false;
    }

    return true;
  });
}

function isColliding(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function checkCollisions() {
  enemies.forEach((enemy, enemyIndex) => {
    bullets.forEach((bullet, bulletIndex) => {
      if (isColliding(enemy, bullet)) {
        enemies.splice(enemyIndex, 1);
        bullets.splice(bulletIndex, 1);
        score += 10;
        scoreEl.textContent = score;
      }
    });

    if (isColliding(player, enemy)) {
      enemies.splice(enemyIndex, 1);
      life--;
      lifeEl.textContent = life;
    }
  });

  if (life <= 0) {
    endGame();
  }
}

async function endGame() {
  gameRunning = false;
  cancelAnimationFrame(animationId);

  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "white";
  ctx.font = "36px Arial";
  ctx.fillText("GAME OVER", 130, 300);
  ctx.font = "20px Arial";
  ctx.fillText(`Score: ${score}`, 200, 340);

  await saveScore(score);
  await loadScores();
}

function gameLoop() {
  if (!gameRunning) {
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  updatePlayer();
  updateBullets();
  updateEnemies();
  checkCollisions();

  drawPlayer();
  drawBullets();
  drawEnemies();

  animationId = requestAnimationFrame(gameLoop);
}

function shoot() {
  if (!gameRunning) {
    return;
  }

  bullets.push({
    x: player.x + player.w / 2 - 3,
    y: player.y,
    w: 6,
    h: 16,
    speed: 8,
  });
}

async function saveScore(finalScore) {
  const name = playerNameInput.value || "Player";

  await fetch("/api/scores", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name,
      score: finalScore,
    }),
  });
}

async function loadScores() {
  const response = await fetch("/api/scores");
  const scores = await response.json();

  scoresEl.innerHTML = "";

  scores.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.name} - ${item.score}`;
    scoresEl.appendChild(li);
  });
}

document.addEventListener("keydown", (event) => {
  keys[event.key] = true;

  if (event.code === "Space") {
    event.preventDefault();
    shoot();
  }
});

document.addEventListener("keyup", (event) => {
  keys[event.key] = false;
});

startBtn.addEventListener("click", initGame);

loadScores();