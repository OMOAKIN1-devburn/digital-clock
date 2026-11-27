// CLOCK SETTINGS

// This stores whether the clock is using 12-hour or 24-hour format.
let is24Hour = false;

// Get the user's saved theme from the browser.
const savedTheme = localStorage.getItem("theme");

// CITY DATA

// Each city has a name, country, and IANA timezone.
const cities = {
  "Africa/Lagos": {
    name: "Lagos",
    country: "Nigeria",
  },

  "Europe/London": {
    name: "London",
    country: "United Kingdom",
  },

  "America/New_York": {
    name: "New York",
    country: "United States",
  },

  "Asia/Dubai": {
    name: "Dubai",
    country: "United Arab Emirates",
  },

  "Asia/Tokyo": {
    name: "Tokyo",
    country: "Japan",
  },

  "Australia/Sydney": {
    name: "Sydney",
    country: "Australia",
  },
};

// A small lookup so common cities show a friendly country name
// instead of the raw continent name from the IANA timezone id.
const countryOverrides = {
  Toronto: "Canada",
  Vancouver: "Canada",
  Shanghai: "China",
  Bamako: "Mali",
  Singapore: "Singapore",
  Beirut: "Lebanon",
  Lagos: "Nigeria",
  Berlin: "Germany",

  // Europe
  Moscow: "Russia",
  Paris: "France",
  Rome: "Italy",
  Madrid: "Spain",
  Lisbon: "Portugal",
  Amsterdam: "Netherlands",
  Warsaw: "Poland",
  Athens: "Greece",
  Stockholm: "Sweden",
  Oslo: "Norway",
  Helsinki: "Finland",
  Zurich: "Switzerland",
  Vienna: "Austria",
  Dublin: "Ireland",
  Kyiv: "Ukraine",
  Istanbul: "Turkey",

  // Asia
  Tokyo: "Japan",
  Kolkata: "India",
  Seoul: "South Korea",
  Ulaanbaatar: "Mongolia",
  Bangkok: "Thailand",
  Jakarta: "Indonesia",
  Manila: "Philippines",
  Karachi: "Pakistan",
  Riyadh: "Saudi Arabia",
  Jerusalem: "Israel",
  Almaty: "Kazakhstan",

  // Africa
  Antananarivo: "Madagascar",
  Cairo: "Egypt",
  Nairobi: "Kenya",
  Johannesburg: "South Africa",
  Accra: "Ghana",
  Casablanca: "Morocco",
  Algiers: "Algeria",
  Tunis: "Tunisia",
  Dakar: "Senegal",

  // Americas & Oceania
  Sau_Paulo: "Brazil",
  Mexico_City: "Mexico",
  Buenos_Aires: "Argentina",
  Santiago: "Chile",
  Bogota: "Columbia",
  Auckland: "New Zealand",
  // add more as you discover mismatches
};

// GET HTML ELEMENTS
const mainTime = document.getElementById("mainTime");
const mainPeriod = document.getElementById("mainPeriod");
const mainDate = document.getElementById("mainDate");
const mainTimezone = document.getElementById("mainTimezone");

const formatToggle = document.getElementById("formatToggle");
const themeToggle = document.getElementById("themeToggle");

const citySelect = document.getElementById("citySelect");

const selectedCityName = document.getElementById("selectedCityName");
const selectedCityCountry = document.getElementById("selectedCityCountry");
const selectedCityTimezone = document.getElementById("selectedCityTimezone");
const selectedCityTime = document.getElementById("selectedCityTime");
const selectedCityDate = document.getElementById("selectedCityDate");
const customCityInput = document.getElementById("customCityInput");
const citySuggestions = document.getElementById("citySuggestions");

const worldTimeElements = document.querySelectorAll(".world-time");
const worldDateElements = document.querySelectorAll(".world-date");
const worldTimezoneElements = document.querySelectorAll(".world-timezone");
const dayNightElements = document.querySelectorAll(".day-night-icon");

// FORMAT TIME
function formatTime(date, timeZone) {
  const options = {
    timeZone: timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: !is24Hour,
  };

  return new Intl.DateTimeFormat("en-Us", options).format(date);
}

// FORMAT DATE
function formatDate(date, timeZone) {
  const options = {
    timeZone: timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  };

  return new Intl.DateTimeFormat("en-US", options).format(date);
}

// Briefly fades an element out and back in, to soften the "snap" of updating text.
function animateTextChange(element, newText) {
  if (element.textContent === newText) {
    return; // nothing changed, skip the animation
  }

  element.classList.add("digit-fade");

  setTimeout(function () {
    element.textContent = newText;
    element.classList.remove("digit-fade");
  }, 80);
}

// UPDATE MAIN CLOCK
function updateMainClock() {
  // Date() gets the current date and time from the user's system.
  const now = new Date();

  animateTextChange(mainTime, formatTime(now).replace(/\s?(AM|PM)$/i, ""));

  mainDate.textContent = formatDate(now);

  mainTimezone.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // AM/PM is only needed when using the 12-hour format.
  if (is24Hour) {
    mainPeriod.textContent = "";
  } else {
    mainPeriod.textContent = now
      .toLocaleTimeString("en-US", {
        hour: "numeric",
      })
      .slice(-2);
  }
}

// UPDATE SELECTED CITY
function updateSelectedCity() {
  const selectedTimezone = citySelect.value;
  const city = cities[selectedTimezone];

  const now = new Date();

  selectedCityName.textContent = city.name;
  selectedCityCountry.textContent = city.country;
  selectedCityTimezone.textContent = selectedTimezone;

  animateTextChange(selectedCityTime, formatTime(now, selectedTimezone));

  selectedCityDate.textContent = formatDate(now, selectedTimezone);
}

// UPDATE WORLD CLOCKS
function updateWorldClocks() {
  const now = new Date();

  const worldTimeElements = document.querySelectorAll(".world-time");
  const worldDateElements = document.querySelectorAll(".world-date");
  const worldTimezoneElements = document.querySelectorAll(".world-timezone");
  const dayNightElements = document.querySelectorAll(".day-night-icon");

  // Update every city time.
  worldTimeElements.forEach(function (element) {
    const timeZone = element.dataset.timezone;

    animateTextChange(element, formatTime(now, timeZone));
  });

  // Updates every city date.
  worldDateElements.forEach(function (element) {
    const timeZone = element.dataset.dateTimezone;

    element.textContent = formatDate(now, timeZone);
  });

  // Update every timezone offset.
  worldTimezoneElements.forEach(function (element) {
    const timeZone = element.dataset.offsetTimezone;

    const timeZoneName = new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone,
      timeZoneName: "longOffset",
    })
      .formatToParts(now)
      .find(function (part) {
        return part.type === "timeZoneName";
      });

    element.textContent = timeZoneName
      ? timeZoneName.value.replace("GMT", "UTC")
      : "UTC";
  });

  // Update every day/night icon.
  dayNightElements.forEach(function (element) {
    const timeZone = element.dataset.iconTimezone;

    const localHour = parseInt(
      new Intl.DateTimeFormat("en-US", {
        timeZone: timeZone,
        hour: "numeric",
        hourCycle: "h23",
      }).format(now),
      10,
    );

    const icon = element.querySelector("i");
    const isDaytime = localHour >= 6 && localHour < 18;

    icon.className = isDaytime ? "fa-solid fa-sun" : "fa-solid fa-moon";
  });
}
// UPDATE EVERYTHING
function updateClock() {
  updateMainClock();
  updateSelectedCity();
  updateWorldClocks();
}

// TIME FORMAT BUTTON
formatToggle.addEventListener("click", function () {
  is24Hour = !is24Hour;

  if (is24Hour) {
    formatToggle.textContent = "24H";
  } else {
    formatToggle.textContent = "12H";
  }

  updateClock();
});

// CITY SELECTION
citySelect.addEventListener("change", function () {
  updateSelectedCity();
  localStorage.setItem("selectedCity", citySelect.value);
});

// DARK MODE
function updateThemeIcon() {
  const icon = themeToggle.querySelector("i");

  if (document.body.classList.contains("dark-mode")) {
    icon.classList.remove("fa-moon");
    icon.classList.add("fa-sun");
  } else {
    icon.classList.remove("fa-sun");
    icon.classList.add("fa-moon");
  }
}

themeToggle.addEventListener("click", function () {
  document.body.classList.toggle("dark-mode");

  const currentTheme = document.body.classList.contains("dark-mode")
    ? "dark"
    : "light";

  localStorage.setItem("theme", currentTheme);

  updateThemeIcon();
});

// LOAD SAVED THEME
if (savedTheme === "dark") {
  document.body.classList.add("dark-mode");
}

// Restore the last selected city from the dropdown
const savedCity = localStorage.getItem("selectedCity");
if (savedCity && cities[savedCity]) {
  citySelect.value = savedCity;
}

updateThemeIcon();

// ADD YOUR OWN CITY
const allTimezones = Intl.supportedValuesOf("timeZone");

// Calculates how many single-letter edits separate two strings.
// Lower number = more similar spelling.
function levenshteinDistance(a, b) {
  const matrix = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1,
        );
      }
    }
  }

  return matrix[b.length][a.length];
}

customCityInput.addEventListener("input", function () {
  const query = customCityInput.value.trim().toLowerCase();
  citySuggestions.innerHTML = "";

  if (query.length === 0) {
    return;
  }

  const matches = allTimezones
    .filter(function (tz) {
      const cityPart = tz.split("/").pop().replace(/_/g, " ").toLowerCase();
      const country = (
        countryOverrides[cityPart.replace(/\b\w/g, (c) => c.toUpperCase())] ||
        ""
      ).toLowerCase();
      return cityPart.includes(query) || country.includes(query);
    })
    .slice(0, 8);

  if (matches.length > 0) {
    matches.forEach(function (tz) {
      const item = document.createElement("div");
      item.className = "city-suggestion-item";
      item.tabIndex = 0;
      item.setAttribute("role", "button");
      item.textContent = tz.replace(/_/g, " ");

      item.addEventListener("click", function () {
        addCityCard(tz);
        customCityInput.value = "";
        citySuggestions.innerHTML = "";
      });

      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.click();
        }
      });

      citySuggestions.appendChild(item);
    });
  } else {
    // No exact matches - find the closest-spelled city names instead.
    const closest = allTimezones
      .map(function (tz) {
        const cityPart = tz.split("/").pop().replace(/_/g, " ").toLowerCase();
        return {
          tz: tz,
          distance: levenshteinDistance(query, cityPart),
        };
      })
      .sort(function (a, b) {
        return a.distance - b.distance;
      })
      .slice(0, 4);

    const hint = document.createElement("div");
    hint.className = "suggestion-hint";
    hint.textContent = "Did you mean:";
    citySuggestions.appendChild(hint);

    closest.forEach(function (result) {
      const item = document.createElement("div");
      item.className = "city-suggestion-item";
      item.tabIndex = 0;
      item.setAttribute("role", "button");
      item.textContent = result.tz.replace(/_/g, " ");

      item.addEventListener("click", function () {
        addCityCard(result.tz);
        customCityInput.value = "";
        citySuggestions.innerHTML = "";
      });

      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.click();
        }
      });

      citySuggestions.appendChild(item);
    });
  }
});

function addCityCard(timezone) {
  const parts = timezone.split("/");
  const cityName = parts[parts.length - 1].replace(/_/g, " ");
  const region = countryOverrides[cityName] || parts[0].replace(/_/g, " ");

  const card = document.createElement("article");
  card.className = "clock-card custom-card";

  card.innerHTML = `
  <div class="clock-card-header">
  <div>
  <h3>${cityName}</h3>
  <p>${region}</p>
  </div>
  <button class="remove-city-btn" title="Remove city">
  <i class="fa-solid fa-xmark"></i>
  </button>
  </div>
  <div class="world-time" data-timezone="${timezone}">00:00:00</div>
  <div class="world-date" data-date-timezone="${timezone}">Loading...</div>
  <div class="world-timezone" data-offset-timezone="${timezone}">UTC</div>
  <div class="day-night-icon" data-icon-timezone="${timezone}">
  <i class="fa-solid fa-sun"></i>
  </div>
  `;

  card.querySelector(".remove-city-btn").addEventListener("click", function () {
    card.remove();
    saveCustomCities();
  });

  worldClockContainer.appendChild(card);
  saveCustomCities();
  updateClock();
}

function saveCustomCities() {
  const defaultZones = Object.keys(cities);
  const allCards = document.querySelectorAll(".world-time[data-timezone]");
  const customZones = Array.from(allCards)

    .map((el) => el.dataset.timezone)
    .filter((tz) => !defaultZones.includes(tz));
  localStorage.setItem("customCities", JSON.stringify(customZones));
}

function loadCustomCities() {
  const saved = JSON.parse(localStorage.getItem("customCities") || "[]");
  saved.forEach((tz) => addCityCard(tz));
}

loadCustomCities();

// START CLOCK

// Run immediately when the page loads.
updateClock();

// Update the clock every second.
setInterval(updateClock, 1000);
