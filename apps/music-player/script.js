const disc = document.getElementById("disc");
const title = document.getElementById("title");
const composer = document.getElementById("composer");
const seek = document.getElementById("seek");
const elapsedLabel = document.getElementById("elapsed");
const lengthLabel = document.getElementById("length");
const playButton = document.getElementById("play");
const volume = document.getElementById("volume");
const list = document.getElementById("songs");

const semitones = { C: 0, "C#": 1, D: 2, "D#": 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, A: 9, "A#": 10, B: 11 };

let current = 0;
let song = readSong(songs[current]);
let position = 0; // seconds into the song while paused
let startedAt = 0; // audio clock time that matches second 0 of the song
let playing = false;
let nextNote = 0;
let timer;
let audio;
let output;
let sounding = [];

volume.value = load("music-volume", 60);

function frequency(name) {
  const [, letter, octave] = name.match(/^([A-G]#?)(\d)$/);
  const stepsFromA4 = semitones[letter] - 9 + (Number(octave) - 4) * 12;
  return 440 * 2 ** (stepsFromA4 / 12);
}

function readSong({ notes, tempo }) {
  let time = 0;
  const list = notes.split(" ").map((note) => {
    const [name, beats] = note.split(":");
    const seconds = (Number(beats) * 60) / tempo;
    const result = { name, start: time, seconds };
    time += seconds;
    return result;
  });
  return { notes: list, length: time };
}

function now() {
  return playing ? Math.min(Math.max(audio.currentTime - startedAt, 0), song.length) : position;
}

function setVolume() {
  // Squared, because ears hear loudness that way.
  if (output) output.gain.value = (volume.value / 100) ** 2 * 0.6;
}

function playNote(note) {
  if (note.name === "R") return;
  const start = Math.max(startedAt + note.start, audio.currentTime);
  const end = startedAt + note.start + note.seconds;
  if (end - start < 0.03) return;

  const oscillator = audio.createOscillator();
  const envelope = audio.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = frequency(note.name);
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(1, start + 0.015);
  envelope.gain.linearRampToValueAtTime(0, end);
  oscillator.connect(envelope).connect(output);
  oscillator.start(start);
  oscillator.stop(end);
  sounding.push(oscillator);
  oscillator.onended = () => (sounding = sounding.filter((other) => other !== oscillator));
}

// Looks a second ahead, so notes stay on time even when the tab is in the background.
function schedule() {
  while (nextNote < song.notes.length && song.notes[nextNote].start < now() + 1.2) {
    playNote(song.notes[nextNote++]);
  }
  if (now() >= song.length) {
    choose(current + 1, true);
    return;
  }
  render();
}

async function play() {
  if (!audio) {
    audio = new AudioContext();
    output = audio.createGain();
    output.connect(audio.destination);
    setVolume();
  }
  await audio.resume();
  if (playing) return;
  if (position >= song.length) position = 0;
  startedAt = audio.currentTime + 0.05 - position;
  nextNote = song.notes.findIndex((note) => note.start + note.seconds > position);
  playing = true;
  timer = setInterval(schedule, 200);
  schedule();
}

function pause() {
  position = now();
  playing = false;
  clearInterval(timer);
  sounding.forEach((oscillator) => oscillator.stop());
  sounding = [];
  render();
}

function choose(index, start = playing) {
  pause();
  current = (index + songs.length) % songs.length;
  song = readSong(songs[current]);
  position = 0;
  render();
  if (start) play();
}

function format(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function render() {
  title.textContent = songs[current].title;
  composer.textContent = songs[current].composer;
  elapsedLabel.textContent = format(now());
  lengthLabel.textContent = format(song.length);
  seek.value = (now() / song.length) * 1000;
  playButton.textContent = playing ? "Pause" : "Play";
  disc.classList.toggle("playing", playing);
  [...list.children].forEach((row, index) => {
    row.firstChild.setAttribute("aria-current", index === current);
  });
}

songs.forEach(({ title }, index) => {
  const button = document.createElement("button");
  button.textContent = title;
  button.addEventListener("click", () => choose(index, true));
  const row = document.createElement("li");
  row.append(button);
  list.append(row);
});

playButton.addEventListener("click", () => (playing ? pause() : play()));
document.getElementById("previous").addEventListener("click", () => choose(current - 1));
document.getElementById("next").addEventListener("click", () => choose(current + 1));

seek.addEventListener("input", () => {
  // Read the slider first, because pause() moves it back to the old position.
  const target = (seek.value / 1000) * song.length;
  const wasPlaying = playing;
  pause();
  position = target;
  render();
  if (wasPlaying) play();
});

volume.addEventListener("input", () => {
  setVolume();
  save("music-volume", Number(volume.value));
});

render();
