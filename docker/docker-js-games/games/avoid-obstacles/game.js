const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const startBtn = document.getElementById("startBtn");
const playerNameInput = document.getElementById("playerName");
const scoresEl = document.getElementById("scores");

let player;
let obstacles;
let keys;
let score;
let gameRunning;
let obstacleTimer;
let animationId;

function initGame() {
  player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 70,
    w: 50,
    h: 35,
    speed: 7,
  };

  obstacles = [];
  keys = {};
  score = 0;
  obstacleTimer = 0;
  gameRunning = true;

  scoreEl.textContent = score;

  cancelAnimationFrame(animationId);
  gameLoop();
}

function drawPlayer() {
  ctx.fillStyle = "#00e676";
  ctx.fillRect(player.x, player.y, player.w, player.h);
}

function drawObstacles() {
  ctx.fillStyle = "#ff1744";

  obstacles.forEach((obstacle) => {
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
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

function updateObstacles() {
  obstacleTimer++;

  if (obstacleTimer > 28) {
    const width = 30 + Math.random() * 60;

    obstacles.push({
      x: Math.random() * (canvas.width - width),
      y: -40,
      w: width,
      h: 30,
      speed: 3 + Math.random() * 3,
    });

    obstacleTimer = 0;
  }

  obstacles.forEach((obstacle) => {
    obstacle.y += obstacle.speed;
  });

  obstacles = obstacles.filter((obstacle) => obstacle.y < canvas.height + 50);
}

function isColliding(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function checkCollision() {
  for (const obstacle of obstacles) {
    if (isColliding(player, obstacle)) {
      endGame();
      break;
    }
  }
}

function updateScore() {
  score++;
  scoreEl.textContent = score;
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
  updateObstacles();
  checkCollision();
  updateScore();

  drawPlayer();
  drawObstacles();

  animationId = requestAnimationFrame(gameLoop);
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
});

document.addEventListener("keyup", (event) => {
  keys[event.key] = false;
});

startBtn.addEventListener("click", initGame);

loadScores();