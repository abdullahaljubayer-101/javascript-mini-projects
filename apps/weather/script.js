const form = document.getElementById("form");
const input = document.getElementById("input");
const message = document.getElementById("message");
const now = document.getElementById("now");
const days = document.getElementById("days");

// Open-Meteo describes the sky with a WMO code number.
const skies = [
  [[0], "☀️", "Clear sky"],
  [[1, 2], "🌤️", "Partly cloudy"],
  [[3], "☁️", "Cloudy"],
  [[45, 48], "🌫️", "Fog"],
  [[51, 53, 55, 56, 57], "🌦️", "Drizzle"],
  [[61, 63, 65, 66, 67, 80, 81, 82], "🌧️", "Rain"],
  [[71, 73, 75, 77, 85, 86], "🌨️", "Snow"],
  [[95, 96, 99], "⛈️", "Thunderstorm"],
];

function describe(code) {
  const [, icon, name] = skies.find(([codes]) => codes.includes(code)) ?? [[], "🌍", "Unknown"];
  return { icon, name };
}

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`The weather service answered ${response.status}`);
  return response.json();
}

let latestSearch = 0;

async function search(city) {
  const id = ++latestSearch;
  message.className = "message";
  message.textContent = "Looking outside...";

  try {
    const places = await getJson(
      `https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=${encodeURIComponent(city)}`
    );
    const place = places.results?.[0];
    if (!place) {
      if (id === latestSearch) fail(`I couldn't find "${city}".`);
      return;
    }

    const weather = await getJson(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
        "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5"
    );

    // Ignore this answer when a newer search has already started.
    if (id !== latestSearch) return;
    show(place, weather);
    save("weather", city);
  } catch {
    if (id === latestSearch) fail("I couldn't reach the weather service. Please try again.");
  }
}

function fail(text) {
  message.className = "message bad";
  message.textContent = text;
  now.hidden = true;
  days.replaceChildren();
}

function show(place, weather) {
  const current = weather.current;
  const sky = describe(current.weather_code);

  message.textContent = "";
  now.hidden = false;
  document.getElementById("icon").textContent = sky.icon;
  document.getElementById("temperature").textContent = `${Math.round(current.temperature_2m)}°C`;
  document.getElementById("place").textContent = [place.name, place.country].filter(Boolean).join(", ");
  document.getElementById("details").textContent =
    `${sky.name}, feels like ${Math.round(current.apparent_temperature)}°C, ` +
    `humidity ${current.relative_humidity_2m}%, wind ${Math.round(current.wind_speed_10m)} km/h`;

  days.replaceChildren(
    ...weather.daily.time.map((date, index) => {
      const day = document.createElement("li");
      const { icon, name } = describe(weather.daily.weather_code[index]);
      const weekday = new Date(`${date}T12:00`).toLocaleDateString("en-GB", { weekday: "short" });

      const picture = document.createElement("p");
      picture.className = "small-icon";
      picture.textContent = icon;
      picture.title = name;

      const high = Math.round(weather.daily.temperature_2m_max[index]);
      const low = Math.round(weather.daily.temperature_2m_min[index]);
      day.append(index === 0 ? "Today" : weekday, picture, `${high}° / ${low}°`);
      return day;
    })
  );
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = input.value.trim();
  if (city) search(city);
});

search(load("weather", "Dhaka"));
