const board = document.getElementById("notes");
const add = document.getElementById("add");
const empty = document.getElementById("empty");

let notes = load("sticky-notes", []);

add.addEventListener("click", () => {
  notes.push({ text: "" });
  render();
  board.lastElementChild.querySelector("textarea").focus();
});

function render() {
  save("sticky-notes", notes);
  empty.hidden = notes.length > 0;
  board.replaceChildren(...notes.map(createNote));
}

function createNote(note) {
  const paper = document.createElement("div");
  paper.className = "note";

  const text = document.createElement("textarea");
  text.value = note.text;
  text.placeholder = "Write here...";
  text.setAttribute("aria-label", "Note");
  // Saves on every key press, so closing the tab never loses a note.
  text.addEventListener("input", () => {
    note.text = text.value;
    save("sticky-notes", notes);
  });

  const remove = document.createElement("button");
  remove.type = "button";
  remove.textContent = "Delete";
  remove.addEventListener("click", () => {
    if (note.text.trim() && !confirm("Delete this note?")) return;
    notes = notes.filter((other) => other !== note);
    render();
  });

  paper.append(text, remove);
  return paper;
}

render();
