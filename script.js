const canvas = document.getElementById("road");
const ctx = canvas.getContext("2d");

const distanceEl = document.getElementById("distance");
const speedEl = document.getElementById("speed");
const bestEl = document.getElementById("best");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("start-btn");

const roadLeft = 45;
const roadWidth = 330;
const lanePositions = [77, 187, 297];
const npcColors = ["#dc2626", "#f59e0b", "#16a34a", "#9333ea", "#0ea5e9"];

const player = {
    x: 187,
    y: 470,
    width: 46,
    height: 84,
    moveSpeed: 310
};

let enemies = [];
let roadOffset = 0;
let roadSpeed = 280;
let distance = 0;
let bestDistance = 0;
let isRunning = false;
let isGameOver = false;
let lastTime = 0;

const keys = {
    left: false,
    right: false
};

function startGame() {
    player.x = lanePositions[1];
    enemies = [];
    roadOffset = 0;
    roadSpeed = 280;
    distance = 0;
    isRunning = true;
    isGameOver = false;
    lastTime = performance.now();

    statusEl.textContent = "Заїзд триває. Уникайте зіткнень із зустрічним трафіком.";
    statusEl.className = "status";
    startBtn.textContent = "Перезапустити";
    startBtn.blur();

    updateHud();
    requestAnimationFrame(gameLoop);
}

function spawnEnemy() {
    const laneIndex = Math.floor(Math.random() * lanePositions.length);
    const color = npcColors[Math.floor(Math.random() * npcColors.length)];

    enemies.push({
        x: lanePositions[laneIndex],
        y: -90,
        width: 46,
        height: 84,
        color: color
    });
}

function hasCollision(a, b) {
    const pad = 4;
    return (
        a.x + pad < b.x + b.width - pad &&
        a.x + a.width - pad > b.x + pad &&
        a.y + pad < b.y + b.height - pad &&
        a.y + a.height - pad > b.y + pad
    );
}

function update(dt) {
    if (keys.left) {
        player.x -= player.moveSpeed * dt;
    }
    if (keys.right) {
        player.x += player.moveSpeed * dt;
    }

    const minX = roadLeft + 6;
    const maxX = roadLeft + roadWidth - player.width - 6;
    if (player.x < minX) player.x = minX;
    if (player.x > maxX) player.x = maxX;

    roadSpeed = Math.min(540, 280 + distance * 25);
    roadOffset = (roadOffset + roadSpeed * dt) % 60;
    distance += (roadSpeed / 2400) * dt;

    if (enemies.length === 0 || enemies[enemies.length - 1].y > 195) {
        spawnEnemy();
    }

    const enemySpeed = roadSpeed * 0.82;
    for (let i = enemies.length - 1; i >= 0; i--) {
        enemies[i].y += enemySpeed * dt;

        if (hasCollision(player, enemies[i])) {
            endGame();
            return;
        }

        if (enemies[i].y > canvas.height + 20) {
            enemies.splice(i, 1);
        }
    }

    updateHud();
}

function endGame() {
    isRunning = false;
    isGameOver = true;

    if (distance > bestDistance) {
        bestDistance = distance;
    }

    updateHud();
    statusEl.textContent = `Зіткнення! Пройдено ${distance.toFixed(2)} км.`;
    statusEl.className = "status crash";
    startBtn.textContent = "Грати знову";
}

function updateHud() {
    distanceEl.textContent = `${distance.toFixed(2)} км`;
    speedEl.textContent = `${Math.round(roadSpeed * 0.25)} км/год`;
    bestEl.textContent = `${bestDistance.toFixed(2)} км`;
}

function drawRoad() {
    ctx.fillStyle = "#4d7c0f";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#334155";
    ctx.fillRect(roadLeft, 0, roadWidth, canvas.height);

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(roadLeft + 4, 0, 4, canvas.height);
    ctx.fillRect(roadLeft + roadWidth - 8, 0, 4, canvas.height);

    ctx.fillStyle = "#e2e8f0";
    const divider1 = roadLeft + roadWidth / 3;
    const divider2 = roadLeft + (roadWidth * 2) / 3;

    for (let y = -60 + roadOffset; y < canvas.height; y += 60) {
        ctx.fillRect(divider1 - 2, y, 4, 34);
        ctx.fillRect(divider2 - 2, y, 4, 34);
    }
}

function drawCar(car, color, isPlayer) {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(car.x - 4, car.y + 12, 4, 18);
    ctx.fillRect(car.x + car.width, car.y + 12, 4, 18);
    ctx.fillRect(car.x - 4, car.y + car.height - 30, 4, 18);
    ctx.fillRect(car.x + car.width, car.y + car.height - 30, 4, 18);

    ctx.fillStyle = color;
    ctx.fillRect(car.x, car.y, car.width, car.height);

    ctx.fillStyle = "#bae6fd";
    if (isPlayer) {
        ctx.fillRect(car.x + 6, car.y + 16, car.width - 12, 18);
        ctx.fillRect(car.x + 8, car.y + 54, car.width - 16, 12);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(car.x + 5, car.y + 2, 10, 5);
        ctx.fillRect(car.x + car.width - 15, car.y + 2, 10, 5);
    } else {
        ctx.fillRect(car.x + 6, car.y + 48, car.width - 12, 18);
        ctx.fillRect(car.x + 8, car.y + 16, car.width - 16, 12);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(car.x + 5, car.y + car.height - 6, 10, 5);
        ctx.fillRect(car.x + car.width - 15, car.y + car.height - 6, 10, 5);
    }
}

function drawScene() {
    drawRoad();

    for (let i = 0; i < enemies.length; i++) {
        drawCar(enemies[i], enemies[i].color, false);
    }

    drawCar(player, "#2563eb", true);

    if (isGameOver) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#ffffff";
        ctx.textAlign = "center";
        ctx.font = "bold 30px Arial";
        ctx.fillText("ГРУ ЗАВЕРШЕНО", canvas.width / 2, canvas.height / 2 - 18);

        ctx.font = "18px Arial";
        ctx.fillText(`Пройдено: ${distance.toFixed(2)} км`, canvas.width / 2, canvas.height / 2 + 20);
    }
}

function gameLoop(timestamp) {
    if (!isRunning) {
        drawScene();
        return;
    }

    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;

    update(dt);
    drawScene();

    if (isRunning) {
        requestAnimationFrame(gameLoop);
    }
}

document.addEventListener("keydown", function (event) {
    if (event.code === "ArrowLeft" || event.code === "KeyA") {
        keys.left = true;
        event.preventDefault();
    }
    if (event.code === "ArrowRight" || event.code === "KeyD") {
        keys.right = true;
        event.preventDefault();
    }
});

document.addEventListener("keyup", function (event) {
    if (event.code === "ArrowLeft" || event.code === "KeyA") {
        keys.left = false;
    }
    if (event.code === "ArrowRight" || event.code === "KeyD") {
        keys.right = false;
    }
});

startBtn.addEventListener("click", startGame);
drawScene();
