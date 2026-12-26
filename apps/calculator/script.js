const sumLine = document.getElementById("sum");
const resultLine = document.getElementById("result");
const keys = document.getElementById("keys");

const layout = ["C", "(", ")", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "⌫", "="];
const names = { C: "Clear", "÷": "Divide", "×": "Multiply", "−": "Minus", "+": "Plus", "⌫": "Backspace", "=": "Equals", ".": "Point" };
const fromKeyboard = { "/": "÷", "*": "×", x: "×", "-": "−", Enter: "=", Backspace: "⌫", Escape: "C", c: "C", ",": "." };

let text = "";
let answered = false;

function press(key) {
  if (key === "C") {
    text = "";
    sumLine.textContent = "";
    answered = false;
  } else if (key === "⌫") {
    text = answered ? "" : text.slice(0, -1);
    answered = false;
  } else if (key === "=") {
    if (text) showAnswer();
    return;
  } else {
    // After an answer, a number starts a new sum and an operator continues from it.
    if (answered && !"+−×÷".includes(key)) text = "";
    answered = false;
    text += key;
  }
  resultLine.textContent = text || "0";
}

function showAnswer() {
  sumLine.textContent = `${text} =`;
  try {
    // 12 digits hides tiny decimal errors such as 0.1 + 0.2 = 0.30000000000000004.
    const answer = Number(calculate(text).toPrecision(12));
    text = String(answer).replace("-", "−");
    resultLine.textContent = text;
  } catch (error) {
    text = "";
    resultLine.textContent = error.message;
  }
  answered = true;
}

// Reads the sum from left to right with three small functions:
// a sum is made of products, a product is made of values,
// and a value is a number, a minus sign or something in brackets.
function calculate(sum) {
  const parts = sum.match(/(?:\d+\.?\d*|\.\d+)(?:e\+?−?\d+)?|[+−×÷().]/g) ?? [];
  let position = 0;

  function readSum() {
    let total = readProduct();
    while (parts[position] === "+" || parts[position] === "−") {
      const operator = parts[position++];
      const next = readProduct();
      total = operator === "+" ? total + next : total - next;
    }
    return total;
  }

  function readProduct() {
    let total = readValue();
    while (parts[position] === "×" || parts[position] === "÷" || parts[position] === "(") {
      // 2(3) means 2 × (3), so a bracket does not need its own sign.
      const operator = parts[position] === "(" ? "×" : parts[position++];
      const next = readValue();
      if (operator === "÷" && next === 0) throw new Error("Can't divide by 0");
      total = operator === "×" ? total * next : total / next;
    }
    return total;
  }

  function readValue() {
    const part = parts[position++];
    if (part === "−") return -readValue();
    if (part === "+") return readValue();
    if (part === "(") {
      const inside = readSum();
      if (parts[position++] !== ")") throw new Error("Bracket not closed");
      return inside;
    }
    const number = Number(part?.replace("−", "-"));
    if (Number.isNaN(number)) throw new Error("Check the sum");
    return number;
  }

  const answer = readSum();
  if (position < parts.length) throw new Error("Check the sum");
  if (!Number.isFinite(answer)) throw new Error("Too big");
  return answer;
}

for (const key of layout) {
  const button = document.createElement("button");
  button.className = "key";
  if (!/[\d.]/.test(key)) button.classList.add("symbol");
  if (key === "=") button.classList.add("equals");
  button.textContent = key;
  if (names[key]) button.setAttribute("aria-label", names[key]);
  button.addEventListener("click", () => press(key));
  keys.append(button);
}

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = fromKeyboard[event.key] ?? event.key;
  if (!layout.includes(key)) return;
  event.preventDefault();
  press(key);
});
