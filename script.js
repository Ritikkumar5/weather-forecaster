// API Key
const API_KEY = "168771779c71f3d64106d8a88376808a";

// Tab Switching
const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const searchForm = document.querySelector("[data-searchForm]");
const userInfoContainer = document.querySelector(".userInfoContainer");
const grantAccessContainer = document.querySelector(".grantLocationContainer");
const loadingContainer = document.querySelector(".loadingContainer");

const notFound = document.querySelector(".errorContainer");
const errorBtn = document.querySelector("[data-errorButton]");
const errorText = document.querySelector("[data-errorText]");
const errorImage = document.querySelector("[data-errorImg]");

let currentTab = userTab;
currentTab.classList.add("currentTab");
getFromSessionStorage();

function switchTab(newTab) {
  notFound.classList.remove("active");
  if (currentTab != newTab) {
    currentTab.classList.remove("currentTab");
    currentTab = newTab;
    currentTab.classList.add("currentTab");

    if (!searchForm.classList.contains("active")) {
      searchForm.classList.add("active");
      userInfoContainer.classList.remove("active");
      grantAccessContainer.classList.remove("active");
    } else {
      searchForm.classList.remove("active");
      userInfoContainer.classList.remove("active");
      getFromSessionStorage();
    }
  }
}

userTab.addEventListener("click", () => {
  switchTab(userTab);
});

searchTab.addEventListener("click", () => {
  switchTab(searchTab);
});

function getFromSessionStorage() {
  const localCoordinates = sessionStorage.getItem("userCoordinates");

  if (!localCoordinates) {
    grantAccessContainer.classList.add("active");
  } else {
    const coordinates = JSON.parse(localCoordinates);
    fetchWeatherInfo(coordinates);
  }
}

async function fetchWeatherInfo(coordinates) {
  const { lat, lon } = coordinates;
  grantAccessContainer.classList.remove("active");
  loadingContainer.classList.add("active");

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );

    const data = await response.json();
    if (!data.sys) throw data;

    loadingContainer.classList.remove("active");
    userInfoContainer.classList.add("active");
    renderWeatherInfo(data);
  } catch (err) {
    loadingContainer.classList.remove("active");
    notFound.classList.add("active");
    errorImage.style.display = "none";
    errorText.innerText = `Error: ${err?.message}`;
    errorBtn.style.display = "block";
    errorBtn.addEventListener("click", fetchWeatherInfo);
  }
}

function renderWeatherInfo(weatherInfo) {
  const cityName = document.querySelector("[data-cityName]");
  const countryFlag = document.querySelector("[data-countryFlag]");
  const description = document.querySelector("[data-weatherDesc]");
  const weatherIcon = document.querySelector("[data-weatherIcon]");
  const temp = document.querySelector("[data-temp]");
  const windspeed = document.querySelector("[data-windspeed]");
  const humidity = document.querySelector("[data-humidity]");
  const clouds = document.querySelector("[data-clouds]");

  cityName.innerText = weatherInfo?.name;
  countryFlag.src = `https://flagcdn.com/144x108/${weatherInfo?.sys?.country.toLowerCase()}.png`;
  description.innerText = weatherInfo?.weather?.[0]?.description;
  weatherIcon.src = `http://openweathermap.org/img/w/${weatherInfo?.weather?.[0]?.icon}.png`;
  temp.innerText = `${weatherInfo?.main?.temp.toFixed(2)} °C`;
  windspeed.innerText = `${weatherInfo?.wind?.speed.toFixed(2)} m/s`;
  humidity.innerText = `${weatherInfo?.main?.humidity.toFixed(2)} %`;
  clouds.innerText = `${weatherInfo?.clouds?.all.toFixed(2)} %`;
}

const grantAccessButton = document.querySelector("[data-grantAccess]");

function getLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(showPosition);
  } else {
    grantAccessButton.style.display = "none";
  }
}

function showPosition(position) {
  const userCoordinates = {
    lat: position.coords.latitude,
    lon: position.coords.longitude,
  };
  sessionStorage.setItem("userCoordinates", JSON.stringify(userCoordinates));
  fetchWeatherInfo(userCoordinates);
}

grantAccessButton.addEventListener("click", getLocation);

// Search for weather
const searchInput = document.querySelector("[data-searchInput]");

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (searchInput.value === "") return;
  fetchSearchWeatherInfo(searchInput.value);
  searchInput.value = "";
});

async function fetchSearchWeatherInfo(city) {
  loadingContainer.classList.add("active");
  userInfoContainer.classList.remove("active");
  grantAccessContainer.classList.remove("active");
  notFound.classList.remove("active");
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    const data = await response.json();
    if (!data.sys) throw data;
    loadingContainer.classList.remove("active");
    userInfoContainer.classList.add("active");
    renderWeatherInfo(data);
  } catch (err) {
    loadingContainer.classList.remove("active");
    userInfoContainer.classList.remove("active");
    notFound.classList.add("active");
    errorText.innerText = `${err?.message}`;
    errorBtn.style.display = "none";
  }
}


// feature-3
// ------------------- ✅ VOICE SEARCH FEATURE - English Only -------------------

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US"; // English only
  recognition.interimResults = false;

  function startVoiceSearch() {
    document.getElementById("voiceText").innerText = "Listening...";
    document.getElementById("micButton").classList.add("listening");
    recognition.start();

    recognition.onresult = (event) => {
      const voiceCommand = event.results[0][0].transcript.toLowerCase().trim();
      document.getElementById("micButton").classList.remove("listening");
      document.getElementById("voiceText").innerText = `You said: "${voiceCommand}"`;
      handleVoiceCommand(voiceCommand);
    };

    recognition.onerror = (event) => {
      document.getElementById("micButton").classList.remove("listening");
      document.getElementById("voiceText").innerText = "Error capturing voice!";
      console.error("Voice Error:", event.error);
    };
  }

  function handleVoiceCommand(command) {
    // Smart City Extraction from any sentence
    const cityMatch = extractCityName(command);
    if (cityMatch) {
      highlightCity(cityMatch);
      speak(`Getting weather for ${cityMatch}`);
      fetchSearchWeatherInfo(cityMatch);
    } else {
      speak("Sorry, I couldn't understand that. Please speak a valid city name in English.");
    }
  }

  function extractCityName(command) {
    // Possible phrases to remove
    const ignorePhrases = [
      "weather in",
      "weather for",
      "weather at",
      "what's the weather in",
      "what is the weather in",
      "weather",
      "temperature in",
      "in",
      "for",
      "at",
      "'s weather"
    ];

    let city = command;
    ignorePhrases.forEach(phrase => {
      if (city.includes(phrase)) {
        city = city.replace(phrase, "");
      }
    });

    city = city.trim();
    if (city.length >= 2 && /^[a-zA-Z\s]+$/.test(city)) {
      return city;
    }
    return null;
  }

  function speak(text) {
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    synth.speak(utterance);
  }

  function highlightCity(city) {
    const voiceText = document.getElementById("voiceText");
    voiceText.innerHTML = `✅ City detected: <span class="cityHighlight">${city}</span>`;
  }
} else {
  console.warn("Speech Recognition not supported in this browser.");
}
