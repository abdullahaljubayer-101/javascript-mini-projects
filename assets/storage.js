// Small wrapper around localStorage. Each app saves under its own name, so
// clearing one app never touches the others.
const PREFIX = "mini-projects:";

function load(name, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(PREFIX + name));
    return saved ?? fallback;
  } catch {
    return fallback;
  }
}

function save(name, value) {
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify(value));
  } catch {
    // Storage is blocked or full. The app still works, it just won't remember.
  }
}

function forget(name) {
  try {
    localStorage.removeItem(PREFIX + name);
  } catch {
    // Nothing to forget when storage is blocked.
  }
}
