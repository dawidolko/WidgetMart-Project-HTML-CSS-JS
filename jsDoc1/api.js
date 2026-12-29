/*
 * Weather search of the home page. Asks Open-Meteo, which is free and needs no key, for the place, the current
 * weather, the highest UV index of the day and the next five days. The searched cities stay in localStorage. The
 * icons are our own files in img/weather, picked by the WMO weather code.
 */
var city = "";
var searchCity = document.getElementById("search-city");
var searchButton = document.getElementById("search-button");
var clearButton = document.getElementById("clear-history");
var currentCity = document.getElementById("current-city");
var currentTemperature = document.getElementById("temperature");
var currentHumidity = document.getElementById("humidity");
var currentWSpeed = document.getElementById("wind-speed");
var currentUvindex = document.getElementById("uv-index");
var sCity = [];

function find(c) {
  for (var i = 0; i < sCity.length; i++) {
    if (c.toUpperCase() === sCity[i]) {
      return -1;
    }
  }
  return 1;
}

var ICONS = [
  { name: "clear", text: "Clear sky", codes: [0] },
  { name: "partly", text: "Partly cloudy", codes: [1, 2] },
  { name: "cloudy", text: "Overcast", codes: [3] },
  { name: "fog", text: "Fog", codes: [45, 48] },
  { name: "rain", text: "Rain", codes: [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82] },
  { name: "snow", text: "Snow", codes: [71, 73, 75, 77, 85, 86] },
  { name: "storm", text: "Thunderstorm", codes: [95, 96, 99] }
];

function weatherIcon(code, size) {
  var icon = ICONS.find(function (entry) {
    return entry.codes.includes(code);
  }) || ICONS[2];
  var img = document.createElement("img");
  img.src = "img/weather/" + icon.name + ".svg";
  img.alt = icon.text;
  img.width = size;
  img.height = size;
  return img;
}

function dayText(date) {
  return new Date(date + "T12:00").toLocaleDateString();
}

async function getJSON(url, params) {
  var response = await fetch(url + "?" + new URLSearchParams(params));
  if (!response.ok) {
    throw new Error("Open-Meteo answered " + response.status);
  }
  return response.json();
}

async function currentWeather(city) {
  try {
    var found = await getJSON("https://geocoding-api.open-meteo.com/v1/search", { name: city, count: 1, language: "en" });
    if (!found.results) {
      alert("City not found. Please try again.");
      return;
    }
    var place = found.results[0];
    var weather = await getJSON("https://api.open-meteo.com/v1/forecast", {
      latitude: place.latitude,
      longitude: place.longitude,
      current: "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
      daily: "weather_code,temperature_2m_max,relative_humidity_2m_mean,uv_index_max",
      wind_speed_unit: "mph",
      timezone: "auto",
      forecast_days: 6
    });
    showCurrent(place.name, weather);
    showForecast(weather.daily);
    remember(city);
  } catch (error) {
    console.log(error);
    alert("The weather could not be loaded. Check your connection or try again later.");
  }
}

function showCurrent(name, weather) {
  var now = weather.current;
  currentCity.replaceChildren(name + " (" + dayText(weather.daily.time[0]) + ") ", weatherIcon(now.weather_code, 50));
  currentTemperature.textContent = now.temperature_2m.toFixed(1) + " \u2103";
  currentHumidity.textContent = now.relative_humidity_2m + "%";
  currentWSpeed.textContent = now.wind_speed_10m.toFixed(1) + " MPH";
  currentUvindex.textContent = weather.daily.uv_index_max[0];
}

function showForecast(daily) {
  for (var i = 0; i < 5; i++) {
    var day = i + 1;
    document.getElementById("fDate" + i).textContent = dayText(daily.time[day]);
    document.getElementById("fImg" + i).replaceChildren(weatherIcon(daily.weather_code[day], 50));
    document.getElementById("fTemp" + i).textContent = daily.temperature_2m_max[day].toFixed(1) + " \u2103";
    document.getElementById("fHumidity" + i).textContent = daily.relative_humidity_2m_mean[day] + "%";
  }
}

function remember(city) {
  sCity = JSON.parse(localStorage.getItem("cityname")) || [];
  if (find(city) > 0) {
    sCity.push(city.toUpperCase());
    localStorage.setItem("cityname", JSON.stringify(sCity));
    addToList(city);
  }
}

function addToList(c) {
  var listEl = document.createElement("li");
  listEl.textContent = c.toUpperCase();
  listEl.className = "list-group-item";
  listEl.dataset.value = c.toUpperCase();
  document.querySelector(".list-group").appendChild(listEl);
}

function invokePastSearch(event) {
  var liEl = event.target;
  if (liEl.matches("li")) {
    city = liEl.textContent.trim();
    currentWeather(city);
  }
}

function loadLastCity() {
  document.querySelector("ul").innerHTML = "";
  var sCity = JSON.parse(localStorage.getItem("cityname"));
  if (sCity !== null) {
    for (var i = 0; i < sCity.length; i++) {
      addToList(sCity[i]);
    }
    city = sCity[i - 1];
    currentWeather(city);
  }
}

function clearHistory(event) {
  event.preventDefault();
  sCity = [];
  localStorage.removeItem("cityname");
  location.reload();
}

searchCity.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    displayWeather(event);
  }
});

function displayWeather(event) {
  if (event) {
    event.preventDefault();
  }
  if (searchCity.value.trim() !== "") {
    city = searchCity.value.trim();
    currentWeather(city);
  }
}

searchButton.addEventListener("click", displayWeather);
document.addEventListener("click", invokePastSearch);
window.addEventListener("load", loadLastCity);
clearButton.addEventListener("click", clearHistory);
