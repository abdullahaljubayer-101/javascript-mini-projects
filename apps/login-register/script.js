const guest = document.getElementById("guest");
const member = document.getElementById("member");
const form = document.getElementById("form");
const username = document.getElementById("username");
const password = document.getElementById("password");
const submit = document.getElementById("submit");
const message = document.getElementById("message");
const showLogin = document.getElementById("showLogin");
const showRegister = document.getElementById("showRegister");

let accounts = load("accounts", {});
let registering = false;

function say(text, good) {
  message.textContent = text;
  message.className = `message ${good ? "good" : "bad"}`;
}

function switchTo(register) {
  registering = register;
  showLogin.setAttribute("aria-pressed", !register);
  showRegister.setAttribute("aria-pressed", register);
  submit.textContent = register ? "Create account" : "Log in";
  password.autocomplete = register ? "new-password" : "current-password";
  message.textContent = "";
}

// The password itself is never saved. A random salt plus many rounds of hashing
// gives a value that can be compared but not turned back into the password.
async function hash(text, saltHex) {
  const bytes = new TextEncoder().encode(text);
  const salt = Uint8Array.from(saltHex.match(/../g), (pair) => parseInt(pair, 16));
  const key = await crypto.subtle.importKey("raw", bytes, "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 210000 },
    key,
    256
  );
  return toHex(new Uint8Array(bits));
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function register(name, secret) {
  if (secret.length < 6) return say("Use at least 6 characters for the password.");
  const id = name.toLowerCase();
  if (Object.hasOwn(accounts, id)) return say("That username is taken.");

  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  accounts[id] = { name, salt, hash: await hash(secret, salt) };
  save("accounts", accounts);
  form.reset();
  switchTo(false);
  say("Account created. You can log in now.", true);
}

async function login(name, secret) {
  const id = name.toLowerCase();
  const account = Object.hasOwn(accounts, id) ? accounts[id] : null;
  const correct = account && (await hash(secret, account.salt)) === account.hash;
  // The same message for both mistakes, so nobody learns which usernames exist.
  if (!correct) return say("Wrong username or password.");

  form.reset();
  message.textContent = "";
  document.getElementById("welcome").textContent = `Hello, ${account.name}!`;
  guest.hidden = true;
  member.hidden = false;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = username.value.trim();
  if (!name || !password.value) return say("Fill in both boxes.");

  submit.disabled = true;
  try {
    await (registering ? register : login)(name, password.value);
  } finally {
    submit.disabled = false;
  }
});

document.getElementById("logout").addEventListener("click", () => {
  guest.hidden = false;
  member.hidden = true;
  switchTo(false);
});

document.getElementById("clear").addEventListener("click", () => {
  if (!confirm("Delete every account saved in this browser?")) return;
  accounts = {};
  forget("accounts");
  guest.hidden = false;
  member.hidden = true;
  say("All accounts deleted.", true);
});

showLogin.addEventListener("click", () => switchTo(false));
showRegister.addEventListener("click", () => switchTo(true));
