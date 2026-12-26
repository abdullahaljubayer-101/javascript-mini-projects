const canvas = document.getElementById("table");
const pen = canvas.getContext("2d");
const status = document.getElementById("status");
const startButton = document.getElementById("start");
const mode = document.getElementById("mode");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const PADDLE = { width: 12, height: 76, margin: 22, speed: 380 };
const BALL = 12;
const WIN = 7;

const left = { y: 0, score: 0, up: false, down: false };
const right = { y: 0, score: 0, up: false, down: false };
const ball = { x: 0, y: 0, vx: 0, vy: 0 };
let state = "ready"; // ready, playing, paused or over
let lastFrame = 0;
let serveIn = 0;

const middle = (HEIGHT - PADDLE.height) / 2;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function serve(direction) {
  ball.x = (WIDTH - BALL) / 2;
  ball.y = (HEIGHT - BALL) / 2;
  ball.vx = 280 * direction;
  ball.vy = (Math.random() * 2 - 1) * 180;
  serveIn = 0.7;
}

function newGame() {
  for (const player of [left, right]) {
    player.y = middle;
    player.score = 0;
  }
  serve(Math.random() < 0.5 ? -1 : 1);
}

function movePaddles(seconds) {
  if (mode.value === "1") {
    // The computer is a bit slower than a person, so it can be beaten.
    const target = ball.vx > 0 ? ball.y + BALL / 2 : HEIGHT / 2;
    const distance = target - (right.y + PADDLE.height / 2);
    const step = 235 * seconds;
    right.y += clamp(distance, -step, step);
  } else {
    right.y += (Number(right.down) - Number(right.up)) * PADDLE.speed * seconds;
  }
  left.y += (Number(left.down) - Number(left.up)) * PADDLE.speed * seconds;

  for (const player of [left, right]) player.y = clamp(player.y, 0, HEIGHT - PADDLE.height);
}

function bounce(player, x, direction) {
  const movingTowards = Math.sign(ball.vx) === -direction;
  const touching =
    ball.x < x + PADDLE.width && ball.x + BALL > x &&
    ball.y < player.y + PADDLE.height && ball.y + BALL > player.y;
  if (!movingTowards || !touching) return;

  // Hitting with the edge of the paddle sends the ball off at a sharper angle.
  const offset = (ball.y + BALL / 2 - (player.y + PADDLE.height / 2)) / (PADDLE.height / 2);
  const speed = Math.min(Math.abs(ball.vx) * 1.06, 640);
  ball.vx = speed * direction;
  ball.vy = offset * 300;
}

function point(player, direction) {
  player.score++;
  if (player.score === WIN) state = "over";
  serve(direction);
  render();
}

function moveBall(seconds) {
  if (serveIn > 0) {
    serveIn -= seconds;
    return;
  }
  ball.x += ball.vx * seconds;
  ball.y += ball.vy * seconds;

  if (ball.y < 0) {
    ball.y = 0;
    ball.vy = Math.abs(ball.vy);
  } else if (ball.y > HEIGHT - BALL) {
    ball.y = HEIGHT - BALL;
    ball.vy = -Math.abs(ball.vy);
  }

  bounce(left, PADDLE.margin, 1);
  bounce(right, WIDTH - PADDLE.margin - PADDLE.width, -1);

  if (ball.x + BALL < 0) point(right, -1);
  else if (ball.x > WIDTH) point(left, 1);
}

function draw() {
  pen.clearRect(0, 0, WIDTH, HEIGHT);
  pen.fillStyle = "#b9f3fc";
  for (let y = 8; y < HEIGHT; y += 24) pen.fillRect(WIDTH / 2 - 2, y, 4, 12);

  pen.font = "700 44px Poppins, sans-serif";
  pen.textAlign = "center";
  pen.fillText(left.score, WIDTH / 4, 56);
  pen.fillText(right.score, (WIDTH * 3) / 4, 56);

  pen.fillStyle = "#ffc2d9";
  pen.fillRect(PADDLE.margin, left.y, PADDLE.width, PADDLE.height);
  pen.fillStyle = "#b8f2c8";
  pen.fillRect(WIDTH - PADDLE.margin - PADDLE.width, right.y, PADDLE.width, PADDLE.height);
  pen.fillStyle = "#ffe28a";
  pen.fillRect(ball.x, ball.y, BALL, BALL);
}

function frame(time) {
  if (state !== "playing") return;
  // Small fixed steps keep a fast ball from jumping through a paddle.
  let seconds = Math.min((time - lastFrame) / 1000, 0.1);
  lastFrame = time;
  while (seconds > 0 && state === "playing") {
    const step = Math.min(seconds, 1 / 120);
    movePaddles(step);
    moveBall(step);
    seconds -= step;
  }
  draw();
  requestAnimationFrame(frame);
}

function releaseKeys() {
  for (const player of [left, right]) player.up = player.down = false;
}

function run() {
  releaseKeys();
  state = "playing";
  lastFrame = performance.now();
  requestAnimationFrame(frame);
  render();
}

function pause() {
  if (state !== "playing") return;
  state = "paused";
  render();
}

function render() {
  startButton.textContent = { ready: "Start", playing: "Pause", paused: "Continue", over: "Play again" }[state];
  const rightName = mode.value === "1" ? "The computer" : "Right player";
  const leftName = mode.value === "1" ? "You" : "Left player";
  if (state === "over") {
    const winner = left.score > right.score ? leftName : rightName;
    status.textContent = winner === "You" ? "You win!" : `${winner} wins!`;
  } else {
    status.textContent = state === "paused" ? "Paused" : "";
  }
  draw();
}

startButton.addEventListener("click", () => {
  if (state === "playing") return pause();
  if (state !== "paused") newGame();
  run();
});

mode.addEventListener("change", () => {
  state = "ready";
  newGame();
  render();
});

const controls = { w: [left, "up"], s: [left, "down"], arrowup: [right, "up"], arrowdown: [right, "down"] };

function handleKey(event, pressed) {
  const control = controls[event.key.toLowerCase()];
  if (!control || state !== "playing") return;
  event.preventDefault();
  const [player, direction] = control;
  // With one player the arrow keys move your paddle too.
  const target = mode.value === "1" ? left : player;
  target[direction] = pressed;
}

document.addEventListener("keydown", (event) => handleKey(event, true));
document.addEventListener("keyup", (event) => handleKey(event, false));

function follow(event) {
  if (event.pointerType === "mouse" && event.buttons === 0) return;
  const box = canvas.getBoundingClientRect();
  const x = ((event.clientX - box.left) / box.width) * WIDTH;
  const y = ((event.clientY - box.top) / box.height) * HEIGHT;
  const player = mode.value === "1" || x < WIDTH / 2 ? left : right;
  player.y = clamp(y - PADDLE.height / 2, 0, HEIGHT - PADDLE.height);
}

canvas.addEventListener("pointerdown", follow);
canvas.addEventListener("pointermove", follow);

// Leaving the tab pauses the game and lets go of every key.
function letGo() {
  releaseKeys();
  pause();
}
window.addEventListener("blur", letGo);
document.addEventListener("visibilitychange", () => document.hidden && letGo());

newGame();
render();
