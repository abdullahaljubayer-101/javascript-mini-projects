const setup = document.getElementById("setup");
const problem = document.getElementById("problem");
const gameSection = document.getElementById("game");
const status = document.getElementById("status");
const board = document.getElementById("board");
const again = document.getElementById("again");

const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

// { names, scores, squares, turn }, or null before the first game.
let game = load("tic-tac-toe", null);

function randomPlayer() {
  return Math.random() < 0.5 ? "X" : "O";
}

function winningLine() {
  return lines.find(([a, b, c]) => {
    const { squares } = game;
    return squares[a] && squares[a] === squares[b] && squares[b] === squares[c];
  });
}

setup.addEventListener("submit", (event) => {
  event.preventDefault();
  const X = document.getElementById("nameX").value.trim();
  const O = document.getElementById("nameO").value.trim();
  if (!X || !O) {
    problem.textContent = "Both players need a name.";
    return;
  }
  problem.textContent = "";
  game = {
    names: { X, O },
    scores: { X: 0, O: 0 },
    squares: Array(9).fill(null),
    turn: randomPlayer(),
  };
  setup.reset();
  render();
});

function playSquare(index) {
  if (game.squares[index] || winningLine()) return;
  game.squares[index] = game.turn;
  if (winningLine()) game.scores[game.turn]++;
  game.turn = game.turn === "X" ? "O" : "X";
  render();
}

again.addEventListener("click", () => {
  game.squares = Array(9).fill(null);
  render();
});

document.getElementById("end").addEventListener("click", () => {
  game = null;
  forget("tic-tac-toe");
  render();
});

function render() {
  setup.hidden = Boolean(game);
  gameSection.hidden = !game;
  if (!game) return;
  save("tic-tac-toe", game);

  const { names, scores, squares, turn } = game;
  const line = winningLine();
  const full = squares.every(Boolean);
  again.hidden = !line && !full;

  document.getElementById("scoreX").textContent = `${names.X} (X): ${scores.X}`;
  document.getElementById("scoreO").textContent = `${names.O} (O): ${scores.O}`;

  if (line) status.textContent = `${names[squares[line[0]]]} wins!`;
  else if (full) status.textContent = "It's a draw!";
  else status.textContent = `${names[turn]}'s turn (${turn})`;

  [...board.children].forEach((square, index) => {
    square.textContent = squares[index] ?? "";
    square.disabled = Boolean(squares[index] || line);
    square.classList.toggle("won", Boolean(line?.includes(index)));
    square.setAttribute("aria-label", `Square ${index + 1}: ${squares[index] ?? "empty"}`);
  });
}

for (let index = 0; index < 9; index++) {
  const square = document.createElement("button");
  square.className = "square";
  square.addEventListener("click", () => playSquare(index));
  board.append(square);
}

render();
