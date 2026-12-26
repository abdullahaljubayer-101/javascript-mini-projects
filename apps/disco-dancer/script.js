const dancer = document.getElementById("dancer");
const toggle = document.getElementById("toggle");
const speed = document.getElementById("speed");

let timer = null;

function changeColor() {
  const hue = Math.floor(Math.random() * 360);
  document.body.style.backgroundColor = `hsl(${hue} 90% 75%)`;
}

function start() {
  clearInterval(timer);
  timer = setInterval(changeColor, 1000 / speed.value);
  changeColor();
}

function stop() {
  clearInterval(timer);
  timer = null;
  document.body.style.backgroundColor = "";
}

toggle.addEventListener("click", () => {
  if (timer) stop();
  else start();
  dancer.classList.toggle("dancing", Boolean(timer));
  toggle.textContent = timer ? "Stop the disco" : "Start the disco";
});

speed.addEventListener("input", () => timer && start());
