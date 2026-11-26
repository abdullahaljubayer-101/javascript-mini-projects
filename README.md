# ⚡ JavaScript Mini Projects

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/Live-GitHub%20Pages-222?style=flat-square&logo=github)

A collection of small web apps I built with **plain HTML, CSS and vanilla JavaScript**. No frameworks, no libraries. Each one taught me a different piece of front-end development: DOM manipulation, events, timers and saving data in the browser.

🌐 **Live demo:** [abdullahaljubayer-101.github.io/javascript-mini-projects](https://abdullahaljubayer-101.github.io/javascript-mini-projects/)

---

## 🧰 The projects

| Project | What it does | What I practiced |
| ------- | ------------ | ---------------- |
| ✅ **To-Do List** | Add, check off and remove tasks | DOM updates, `localStorage` |
| 🗒️ **Sticky Notes** | Write quick notes; double-click a note to delete it | Event listeners, `localStorage` |
| ⏱️ **Stopwatch** | A stopwatch with a list of projects (double-click to remove one) | Timers, `localStorage` |
| 🧮 **Calculator** | A basic calculator | Handling button input |
| 🔐 **Login / Register** | Sign up and log in, all in the browser | Forms and simple validation with `localStorage` |
| ❌⭕ **Tic Tac Toe** | Two-player game with a random first turn and a saved scoreboard | Game logic, state in `localStorage` |
| 🪩 **Disco Dancer** | The page background flashes random colors | `async`/`await`, random colors |

All of them are linked from the home page (`index.html`). A few tiles on the home page (Clock, Weather, Music Player, Pong) are placeholders for apps I haven't built yet. 🚧

## 🚀 Run it locally

No build step needed. Just clone and open the home page:

```bash
git clone https://github.com/abdullahaljubayer-101/javascript-mini-projects.git
cd javascript-mini-projects
open index.html   # or double-click it
```

## 📁 Structure

```text
javascript-mini-projects/
├── index.html        # Home page with links to every project
├── Calculator/
├── DiscoDancer/
├── LoginRegister/
├── StickyNotes/
├── Stopwatch/
├── TicTacToe/
├── ToDoList/
├── Test/             # Scratch space for trying things out
└── TestNEM/          # Early Node.js + Express + MongoDB setup (not started yet)
```

> ⚠️ The Login/Register demo stores data in `localStorage` only. It's for learning, not real authentication.

---

Made by **Abdullah Al Jubayer** · [GitHub](https://github.com/abdullahaljubayer-101) · [Portfolio](https://abdullahaljubayer.com)
