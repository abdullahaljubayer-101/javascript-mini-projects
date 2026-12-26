const zones = [
  ["My time", undefined],
  ["Dhaka", "Asia/Dhaka"],
  ["Dubai", "Asia/Dubai"],
  ["London", "Europe/London"],
  ["Dublin", "Europe/Dublin"],
  ["New York", "America/New_York"],
  ["San Francisco", "America/Los_Angeles"],
  ["Tokyo", "Asia/Tokyo"],
  ["Sydney", "Australia/Sydney"],
];

const zoneSelect = document.getElementById("zone");
const formatButton = document.getElementById("format");
const time = document.getElementById("time");
const date = document.getElementById("date");

let settings = load("clock", { zone: 0, use24: false });
if (!zones[settings.zone]) settings.zone = 0;

zones.forEach(([city], index) => zoneSelect.add(new Option(city, index)));
zoneSelect.value = settings.zone;

zoneSelect.addEventListener("change", () => {
  settings.zone = Number(zoneSelect.value);
  save("clock", settings);
  showTime();
});

formatButton.addEventListener("click", () => {
  settings.use24 = !settings.use24;
  save("clock", settings);
  showTime();
});

function drawTicks() {
  const ticks = document.getElementById("ticks");
  for (let i = 0; i < 60; i++) {
    const big = i % 5 === 0;
    const tick = document.createElementNS("http://www.w3.org/2000/svg", "line");
    tick.setAttribute("x1", 100);
    tick.setAttribute("x2", 100);
    tick.setAttribute("y1", 14);
    tick.setAttribute("y2", big ? 26 : 18);
    tick.setAttribute("transform", `rotate(${i * 6} 100 100)`);
    if (big) tick.setAttribute("class", "big");
    ticks.append(tick);
  }
}

function turn(id, degrees) {
  document.getElementById(id).setAttribute("transform", `rotate(${degrees} 100 100)`);
}

function showTime() {
  const now = new Date();
  const timeZone = zones[settings.zone][1];

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type) => Number(parts.find((part) => part.type === type).value);
  const hours = read("hour");
  const minutes = read("minute");
  const seconds = read("second");

  turn("hour", (hours % 12) * 30 + minutes / 2);
  turn("minute", minutes * 6 + seconds / 10);
  turn("second", seconds * 6);

  time.textContent = now.toLocaleTimeString(settings.use24 ? "en-GB" : "en-US", { timeZone });
  date.textContent = now.toLocaleDateString("en-GB", { timeZone, dateStyle: "full" });
  formatButton.textContent = settings.use24 ? "Use 12-hour" : "Use 24-hour";
}

// Waits for the start of the next second, so the clock never skips one.
function tick() {
  showTime();
  setTimeout(tick, 1000 - (Date.now() % 1000));
}

drawTicks();
tick();
