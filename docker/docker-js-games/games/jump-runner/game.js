const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const startBtn = document.getElementById("startBtn");
const playerNameInput = document.getElementById("playerName");
const scoresEl = document.getElementById("scores");

let player;
let obstacles;
let score;
let gameRunning;
let obstacleTimer;
let animationId;

const groundY = 300;
const gravity = 0.8;

function initGame() {
  player = {
    x: 80,
    y: groundY - 50,
    w: 40,
    h: 50,
    velocityY: 0,
    jumping: false,
  };

  obstacles = [];
  score = 0;
  obstacleTimer = 0;
  gameRunning = true;

  scoreEl.textContent = score;

  cancelAnimationFrame(animationId);
  gameLoop();
}

function drawGround() {
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(canvas.width, groundY);
  ctx.stroke();
}

function drawPlayer() {
  ctx.fillStyle = "#1d2b64";
  ctx.fillRect(player.x, player.y, player.w, player.h);
}

function drawObstacles() {
  ctx.fillStyle = "#e53935";

  obstacles.forEach((obstacle) => {
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
  });
}

function jump() {
  if (!gameRunning || player.jumping) {
    return;
  }

  player.velocityY = -15;
  player.jumping = true;
}

function updatePlayer() {
  player.y += player.velocityY;
  player.velocityY += gravity;

  if (player.y + player.h >= groundY) {
    player.y = groundY - player.h;
    player.velocityY = 0;
    player.jumping = false;
  }
}

function updateObstacles() {
  obstacleTimer++;

  if (obstacleTimer > 75) {
    const height = 30 + Math.random() * 30;

    obstacles.push({
      x: canvas.width,
      y: groundY - height,
      w: 25 + Math.random() * 25,
      h: height,
      speed: 5 + Math.random() * 2,
    });

    obstacleTimer = 0;
  }

  obstacles.forEach((obstacle) => {
    obstacle.x -= obstacle.speed;
  });

  obstacles = obstacles.filter((obstacle) => obstacle.x + obstacle.w > 0);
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
  ctx.fillText("GAME OVER", 210, 160);
  ctx.font = "20px Arial";
  ctx.fillText(`Score: ${score}`, 280, 200);

  await saveScore(score);
  await loadScores();
}

function gameLoop() {
  if (!gameRunning) {
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawGround();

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
  if (event.code === "Space" || event.key === "ArrowUp") {
    event.preventDefault();
    jump();
  }
});

startBtn.addEventListener("click", initGame);

loadScores();