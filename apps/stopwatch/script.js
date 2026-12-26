const title = document.getElementById("title");
const display = document.getElementById("display");
const toggle = document.getElementById("toggle");
const reset = document.getElementById("reset");
const form = document.getElementById("form");
const input = document.getElementById("input");
const list = document.getElementById("projects");

// Times are in milliseconds. `current` is null when no project is picked.
let projects = load("stopwatch", []);
let current = null;
let saved = 0;
let startedAt = null;

function elapsed() {
  // Measured from the real start time, so a slow or sleeping tab can't make it drift.
  return saved + (startedAt === null ? 0 : Date.now() - startedAt);
}

function format(milliseconds, withTenths = true) {
  const seconds = Math.floor(milliseconds / 1000);
  const pad = (number) => String(number).padStart(2, "0");
  const text = [seconds / 3600, (seconds / 60) % 60, seconds % 60].map((n) => pad(Math.floor(n))).join(":");
  return withTenths ? `${text}.${Math.floor((milliseconds % 1000) / 100)}` : text;
}

function store() {
  if (!current) return;
  current.time = elapsed();
  save("stopwatch", projects);
}

function stop() {
  saved = elapsed();
  startedAt = null;
  store();
}

toggle.addEventListener("click", () => {
  if (startedAt === null) startedAt = Date.now();
  else stop();
  render();
});

reset.addEventListener("click", () => {
  startedAt = null;
  saved = 0;
  store();
  render();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = input.value.trim();
  if (!name) return;
  projects.push({ name, time: 0 });
  save("stopwatch", projects);
  input.value = "";
  render();
});

function pick(project) {
  stop();
  current = current === project ? null : project;
  saved = current ? current.time : 0;
  render();
}

function remove(project) {
  if (project.time > 0 && !confirm(`Delete "${project.name}" and its time?`)) return;
  if (current === project) {
    current = null;
    startedAt = null;
    saved = 0;
  }
  projects = projects.filter((other) => other !== project);
  save("stopwatch", projects);
  render();
}

function render() {
  title.textContent = current ? current.name : "";
  toggle.textContent = startedAt === null ? "Start" : "Stop";
  display.textContent = format(elapsed());

  list.replaceChildren(
    ...projects.map((project) => {
      const row = document.createElement("li");

      const pickButton = document.createElement("button");
      pickButton.className = "pick";
      pickButton.setAttribute("aria-pressed", project === current);
      const name = document.createElement("span");
      name.textContent = project.name;
      const time = document.createElement("span");
      time.textContent = format(project.time, false);
      pickButton.append(name, time);
      pickButton.addEventListener("click", () => pick(project));

      const removeButton = document.createElement("button");
      removeButton.className = "remove";
      removeButton.textContent = "Delete";
      removeButton.addEventListener("click", () => remove(project));

      row.append(pickButton, removeButton);
      return row;
    })
  );
}

setInterval(() => {
  if (startedAt !== null) display.textContent = format(elapsed());
}, 100);

window.addEventListener("pagehide", store);

render();
