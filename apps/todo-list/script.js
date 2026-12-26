const form = document.getElementById("form");
const input = document.getElementById("input");
const list = document.getElementById("tasks");
const count = document.getElementById("count");

let tasks = load("todo-list", []);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.push({ text, done: false });
  input.value = "";
  update();
});

function update() {
  save("todo-list", tasks);
  list.replaceChildren(...tasks.map(createRow));

  const left = tasks.filter((task) => !task.done).length;
  count.textContent = tasks.length
    ? `${left} of ${tasks.length} left to do`
    : "Nothing here yet.";
}

function createRow(task, index) {
  const row = document.createElement("li");
  row.className = "task";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.id = `task-${index}`;
  checkbox.checked = task.done;
  checkbox.addEventListener("change", () => {
    task.done = checkbox.checked;
    update();
    document.getElementById(`task-${index}`).focus();
  });

  // textContent keeps typed HTML as plain text.
  const label = document.createElement("label");
  label.htmlFor = checkbox.id;
  label.textContent = task.text;

  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "Delete";
  remove.setAttribute("aria-label", `Delete ${task.text}`);
  remove.addEventListener("click", () => {
    tasks = tasks.filter((other) => other !== task);
    update();
    input.focus();
  });

  row.append(checkbox, label, remove);
  return row;
}

update();
