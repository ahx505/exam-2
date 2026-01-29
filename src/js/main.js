

let navItems = document.querySelectorAll(".nav-item");
let views = document.querySelectorAll(".view");
let select = document.getElementById("global-country");
let countriesList = [];
let currentCountry = null;


navItems.forEach(function (item) {
  item.addEventListener("click", function (e) {
    e.preventDefault();

    views.forEach(function (view) {
      view.classList.remove("active");
    });

    let viewName = item.getAttribute("data-view");
    let targetView = document.getElementById(viewName + "-view");

    if (targetView) {
      targetView.classList.add("active");
    }

    navItems.forEach(function (nav) {
      nav.classList.remove("active");
    });

    item.classList.add("active");
  });
});




fetch("https://date.nager.at/api/v3/AvailableCountries")
  .then(function (response) {
    return response.json();
  })
  .then(function (data) {
    countriesList = data;

    data.forEach(function (country) {
      let option = document.createElement("option");
      option.value = country.countryCode;
      option.textContent = country.name;
      select.appendChild(option);
    });
  });





function displayContact(country) {

  let cartona = `
    <div class="selected-destination">

      <div class="selected-flag">
        <img src="https://flagcdn.com/w80/${country.cca2.toLowerCase()}.png">
      </div>

      <div class="selected-info">
        <span class="selected-country-name">${country.name.common}</span>
        <span class="selected-city-name">
          • ${country.capital}
        </span>
      </div>

      <button class="clear-selection-btn">
        <i class="fa-solid fa-xmark"></i>
      </button>

    </div>
  `;

  document.getElementById("selected-destination").innerHTML = cartona;

  document.querySelector(".clear-selection-btn")
    .addEventListener("click", clearSelection);
}




select.addEventListener("change", function () {
  let selectedCode = select.value;

  if (selectedCode === "") {
    return;
  }

  fetch("https://restcountries.com/v3.1/alpha/" + selectedCode)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      currentCountry = data[0];
      displayContact(currentCountry);
    });
});



let exploreBtn = document.querySelector("#global-search-btn");
let emptyInfo = document.querySelector(".EmptyInfo");

exploreBtn.addEventListener("click", function () {
  if (currentCountry == null) {
    return;
  }

  emptyInfo.classList.add("d-none");

  displayCountryData(currentCountry);
  DisplayHolidays(currentCountry);
  DisplayEvents(currentCountry);
  DisplayWeather(currentCountry);
  DisplayLongWeekends(currentCountry, 2026);
  fetchSunTimes(currentCountry.latlng[0],currentCountry.latlng[1],currentCountry.name.common);
});




function clearSelection() {
  select.selectedIndex = 0;

  document.getElementById("selected-destination").innerHTML = "";

  document.getElementById("dashboard-country-info").innerHTML = "";

  document.getElementById("country-holidays").innerHTML = "";

  let lwContainer = document.getElementById("lw-content");
  if (lwContainer) {
    lwContainer.innerHTML = "";
  }

  const sunContainer = document.getElementById("sun-times-content");
  if (sunContainer) {
    sunContainer.innerHTML = "";
  }
}






function displayCountryData(country) {
  let codes = Object.keys(country.currencies); 
  let curr = country.currencies[codes[0]];    
  let currencyText = curr.name + " (" + codes[0] + " " + curr.symbol + ")";

  let cartona = `
  <div class="dashboard-country-header">
                <img src="https://flagcdn.com/w160/${country.cca2.toLowerCase()}.png" alt="" class="dashboard-country-flag">
                <div class="dashboard-country-title">
                  <h3>${country.name.common}</h3>
                  <p class="official-name">${country.name.official}</p>
                  <span class="region"><i class="fa-solid fa-location-dot"></i> ${country.region} • ${country.subregion}</span>
                </div>
              </div>
              
              <div class="dashboard-local-time">
                <div class="local-time-display">
                  <i class="fa-solid fa-clock"></i>
                  <span class="local-time-value" id="country-local-time">${country.timezones}</span>
                  <span class="local-time-zone">UTC+02:00</span>
                </div>
              </div>
              
              <div class="dashboard-country-grid">
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-building-columns"></i>
                  <span class="label">Capital</span>
                  <span class="value">${country.capital}</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-users"></i>
                  <span class="label">Population</span>
                  <span class="value">${ country.population.toLocaleString()}</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-ruler-combined"></i>
                  <span class="label">Area</span>
                  <span class="value">${country.area.toLocaleString() + " km²"}</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-globe"></i>
                  <span class="label">Continent</span>
                  <span class="value">${country.region}</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-phone"></i>
                  <span class="label">Calling Code</span>
                  <span class="value">${ country.idd.root + (country.idd.suffixes ? country.idd.suffixes[0] : '')}</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-car"></i>
                  <span class="label">Driving Side</span>
                  <span class="value">Right</span>
                </div>
                <div class="dashboard-country-detail">
                  <i class="fa-solid fa-calendar-week"></i>
                  <span class="label">Week Starts</span>
                  <span class="value">Saturday</span>
                </div>
              </div>
              
              <div class="dashboard-country-extras">
                <div class="dashboard-country-extra">
                  <h4><i class="fa-solid fa-coins"></i> Currency</h4>
                  <div class="extra-tags">
                    <span class="extra-tag">${currencyText}</span>
                  </div>
                </div>
                <div class="dashboard-country-extra">
                  <h4><i class="fa-solid fa-language"></i> Languages</h4>
                  <div class="extra-tags">
                    <span class="extra-tag">${Object.values(country.languages).join(", ")}</span>
                  </div>
                </div>
                <div class="dashboard-country-extra">
                  <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
                  <div class="extra-tags">
                    <span class="extra-tag border-tag">${country.borders ? country.borders.length + " neighbors" : "None"}</span>
                  </div>
                </div>
              </div>
              
              <div class="dashboard-country-actions">
                <a href="https://www.google.com/maps/place/${country.name.common}" target="_blank" class="btn-map-link">
                  <i class="fa-solid fa-map"></i> View on Google Maps
                </a>
              </div>
  `;

  document.getElementById("dashboard-country-info").innerHTML = cartona;

}








// Holidays


function DisplayHolidays(country) {
  let year = 2026;
  let code = country.cca2;
  let container = document.getElementById("country-holidays");
  container.innerHTML = ""; 

  fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${code}`)
    .then(res => res.json())
    .then(holidays => {

      holidays.forEach(h => {
        let d = new Date(h.date);
        let day = d.getDate();
        let month = d.toLocaleString("en-US", { month: "short" });
        let weekDay = d.toLocaleString("en-US", { weekday: "long" });

        let card = document.createElement("div");
        card.classList.add("holiday-card");
        card.innerHTML = `
          <div class="holiday-card-header">
            <div class="holiday-date-box">
              <span class="day">${day}</span>
              <span class="month">${month}</span>
            </div>
            <button class="holiday-action-btn"><i class="fa-regular fa-heart"></i></button>
          </div>
          <h3>${h.localName}</h3>
          <p>${h.name}</p>
          <div class="holiday-card-footer">
            <span><i class="fa-regular fa-calendar"></i> ${weekDay}</span>
            <span>Holiday</span>
          </div>
        `;

        container.appendChild(card);

        card.querySelector(".holiday-action-btn").addEventListener("click", () => {
          let myPlanContainer = document.getElementById("plans-content");

          let emptyState = myPlanContainer.querySelector(".empty-state");
          if (emptyState) emptyState.remove();

          let planItem = document.createElement("div");
          planItem.classList.add("plan-card");
          planItem.innerHTML = `
            <span class="plan-card-type holiday">Holiday</span>
            <div class="plan-card-content">
              <h4>${h.localName}</h4>
              <div class="plan-card-details">
                <div><i class="fa-regular fa-calendar"></i> ${weekDay}, ${month} ${day}</div>
                <div><i class="fa-solid fa-circle-info"></i> ${h.name}</div>
              </div>
              <div class="plan-card-actions">
                <button class="btn-plan-remove"><i class="fa-solid fa-trash"></i> Remove</button>
              </div>
            </div>
          `;

          myPlanContainer.appendChild(planItem);

          planItem.querySelector(".btn-plan-remove").addEventListener("click", () => {
            planItem.remove();

            if (myPlanContainer.children.length === 0) {
              myPlanContainer.innerHTML = `
                <div class="empty-state">
                  <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
                  <h3>No Saved Plans Yet</h3>
                  <p>Start exploring and save holidays, events, or long weekends you like!</p>
                  <button class="btn-primary" id="start-exploring-btn">
                    <i class="fa-solid fa-compass"></i> Start Exploring
                  </button>
                </div>
              `;
            }
          });
          card.querySelector(".holiday-action-btn i").classList.add("added");
        });

      });
    })
    .catch(err => console.error(err));
}








//  Events


function DisplayEvents(country) {
  let eventsContainer = document.getElementById("events-content");
  eventsContainer.innerHTML = ""; 

  if (!country.capital || country.capital.length === 0) {
    eventsContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-ticket"></i></div>
        <h3>No Events Found</h3>
        <p>No events found for this location</p>
      </div>
    `;
    return;
  }

  let apiKey = "VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y";
  let city = encodeURIComponent(country.capital[0]);
  let countryCode = country.cca2;
  let url = `https://corsproxy.io/?https://app.ticketmaster.com/discovery/v2/events.json?apikey=${apiKey}&city=${city}&countryCode=${countryCode}&size=10`;

  fetch(url)
    .then(res => res.json())
    .then(data => {
      let events = data?._embedded?.events || [];

      if (events.length === 0) {
        eventsContainer.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon"><i class="fa-solid fa-ticket"></i></div>
            <h3>No Events Found</h3>
            <p>No events found for this location</p>
          </div>
        `;
        return;
      }

      events.forEach(e => {
        let img = e.images?.[0]?.url || "";
        let category = e.classifications?.[0]?.segment?.name || "General";
        let venue = e._embedded?.venues?.[0]?.name || "Unknown";
        let date = e.dates?.start?.localDate || "N/A";

        let card = document.createElement("div");
        card.classList.add("event-card");
        card.innerHTML = `
          <div class="event-card-image">
            <img src="${img}" alt="${e.name}">
            <span class="event-card-category">${category}</span>
            <button class="event-action-btn"><i class="fa-regular fa-heart"></i></button>
          </div>
          <div class="event-card-body">
            <h3>${e.name}</h3>
            <div class="event-card-info">
              <div><i class="fa-regular fa-calendar"></i> ${date}</div>
              <div><i class="fa-solid fa-location-dot"></i> ${venue}</div>
            </div>
            <a href="${e.url}" target="_blank" class="btn-buy-ticket">
              <i class="fa-solid fa-ticket"></i> Buy Tickets
            </a>
          </div>
        `;

        eventsContainer.appendChild(card);

        card.querySelector(".event-action-btn").addEventListener("click", () => {
          let myPlanContainer = document.getElementById("plans-content");

          let emptyState = myPlanContainer.querySelector(".empty-state");
          if (emptyState) emptyState.remove();

          let planItem = document.createElement("div");
          planItem.classList.add("plan-card");
          planItem.innerHTML = `
            <span class="plan-card-type event">Event</span>
            <div class="plan-card-content">
              <h4>${e.name}</h4>
              <div class="plan-card-details">
                <div><i class="fa-regular fa-calendar"></i> ${date}</div>
                <div><i class="fa-solid fa-circle-info"></i> ${venue}</div>
              </div>
              <div class="plan-card-actions">
                <button class="btn-plan-remove"><i class="fa-solid fa-trash"></i> Remove</button>
              </div>
            </div>
          `;

          myPlanContainer.appendChild(planItem);

          planItem.querySelector(".btn-plan-remove").addEventListener("click", () => {
            planItem.remove();

            if (myPlanContainer.children.length === 0) {
              myPlanContainer.innerHTML = `
                <div class="empty-state">
                  <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
                  <h3>No Saved Plans Yet</h3>
                  <p>Start exploring and save holidays, events, or long weekends you like!</p>
                  <button class="btn-primary" id="start-exploring-btn">
                    <i class="fa-solid fa-compass"></i> Start Exploring
                  </button>
                </div>
              `;
            }
          });
          card.querySelector(".event-action-btn i").classList.add("added");
        });
      });
    })
    .catch(err => console.error(err));
}










// Long Weekends



function DisplayLongWeekends(country) {
  let lwContainer = document.getElementById("lw-content"); 
  let year = 2026;
  let countryCode = country.cca2;
  fetch(`https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`)
    .then(res => res.json())
    .then(data => {

      let dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      let monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

      
        let cartona = "";

      data.forEach((lw, index) => {
        let startDate = new Date(lw.startDate);
        let endDate = new Date(lw.endDate);

        let daysVisual = "";
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
          let isWeekend = d.getDay() === 0 || d.getDay() === 6;
          daysVisual += `
            <div class="lw-day ${isWeekend ? "weekend" : ""}">
              <span class="name">${dayNames[d.getDay()]}</span>
              <span class="num">${d.getDate()}</span>
            </div>
          `;
        }

        let holidayNames = lw.publicHolidays && lw.publicHolidays.length > 0
          ? lw.publicHolidays.map(h => h.localName).join(", ")
          : `Long Weekend #${index + 1}`;


        cartona += `
          <div class="lw-card">
            <div class="lw-card-header">
              <span class="lw-badge"><i class="fa-solid fa-calendar-days"></i> ${lw.dayCount || "N/A"} Days</span>
              <button class="holiday-action-btn"><i class="fa-regular fa-heart"></i></button>
            </div>

            <h3>${holidayNames}</h3>

            <div class="lw-dates">
              <i class="fa-regular fa-calendar"></i> 
              ${monthNames[startDate.getMonth()]} ${startDate.getDate()} - ${monthNames[endDate.getMonth()]} ${endDate.getDate()}, ${year}
            </div>

            <div class="lw-info-box ${lw.extraDay ? "warning" : "success"}">
              <i class="fa-solid fa-${lw.extraDay ? "exclamation-triangle" : "check-circle"}"></i> 
              ${lw.extraDay ? "Extra days off needed!" : "No extra days off needed!"}
            </div>

            <div class="lw-days-visual">
              ${daysVisual}
            </div>
          </div>
        `;
      });

      lwContainer.innerHTML = cartona;
    })
    .catch(err => {

    });
}








// weather

function getWeatherUI(code) {
  const map = {
    0: { text: "Clear sky", icon: "fa-sun", theme: "weather-sunny" },
    1: { text: "Mainly clear", icon: "fa-cloud-sun", theme: "weather-sunny" },
    2: { text: "Partly cloudy", icon: "fa-cloud-sun", theme: "weather-cloudy" },
    3: { text: "Overcast", icon: "fa-cloud", theme: "weather-cloudy" },
    45: { text: "Fog", icon: "fa-smog", theme: "weather-cloudy" },
    48: { text: "Fog", icon: "fa-smog", theme: "weather-cloudy" },
    51: { text: "Drizzle", icon: "fa-cloud-rain", theme: "weather-rainy" },
    61: { text: "Rain", icon: "fa-cloud-rain", theme: "weather-rainy" },
    63: { text: "Heavy rain", icon: "fa-cloud-showers-heavy", theme: "weather-rainy" },
    71: { text: "Snow", icon: "fa-snowflake", theme: "weather-snowy" },
    80: { text: "Rain showers", icon: "fa-cloud-rain", theme: "weather-rainy" },
    95: { text: "Thunderstorm", icon: "fa-bolt", theme: "weather-storm" }
  };
  return map[code] || { text: "Unknown", icon: "fa-cloud", theme: "" };
}

function DisplayWeather(country) {
  if (!country || !country.latlng) return;

  const [lat, lon] = country.latlng;
  const container = document.getElementById("weather-content");

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,weathercode&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;

  fetch(url)
    .then(res => res.json())
    .then(data => renderWeatherUI(data, country, container))
    .catch(err => {
      console.error(err);
      container.innerHTML = `<p>Error loading weather</p>`;
    });
}

function renderWeatherUI(data, country, container) {
  const current = data.current_weather;
  const hourly = data.hourly;
  const daily = data.daily;

  const weatherUI = getWeatherUI(current.weathercode);

  const todayDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });



  let hourlyHTML = hourly.time.slice(0, 8).map((t, i) => {

    const hour = new Date(t).toLocaleTimeString("en-US", { hour: "numeric" });
    const ui = getWeatherUI(hourly.weathercode[i]);

    return `
      <div class="hourly-item ${i === 0 ? "now" : ""}">
        <span class="hourly-time">${i === 0 ? "Now" : hour}</span>
        <div class="hourly-icon"><i class="fa-solid ${ui.icon}"></i></div>
        <span class="hourly-temp">${hourly.temperature_2m[i]}°</span>
      </div>
    `;

  }).join("");


  let daysHTML = daily.time.map((d, i) => {

    const date = new Date(d);
    const ui = getWeatherUI(daily.weathercode[i]);

    return `
      <div class="forecast-day ${i === 0 ? "today" : ""}">
        <div class="forecast-day-name">
          <span class="day-label">${i === 0 ? "Today" : date.toLocaleDateString("en-US", { weekday: "short" })}</span>
          <span class="day-date">${date.getDate()} ${date.toLocaleString("en-US", { month: "short" })}</span>
        </div>
        <div class="forecast-icon"><i class="fa-solid ${ui.icon}"></i></div>
        <div class="forecast-temps">
          <span class="temp-max">${daily.temperature_2m_max[i]}°</span>
          <span class="temp-min">${daily.temperature_2m_min[i]}°</span>
        </div>
        <div class="forecast-precip"><i class="fa-solid fa-droplet"></i><span>${daily.precipitation_probability_max[i] ?? 0}%</span></div>
      </div>
    `;


  }).join("");

  container.innerHTML = `

    <div class="weather-hero-card ${weatherUI.theme}">
      <div class="weather-location">
        <i class="fa-solid fa-location-dot"></i>
        <span>${country.name.common}</span>
        <span class="weather-time">${todayDate}</span>
      </div>

      <div class="weather-hero-main">
        <div class="weather-hero-left">
          <div class="weather-hero-icon"><i class="fa-solid ${weatherUI.icon}"></i></div>
          <div class="weather-hero-temp">
            <span class="temp-value">${current.temperature}</span>
            <span class="temp-unit">°C</span>
          </div>
        </div>

        <div class="weather-hero-right">
          <div class="weather-condition">${weatherUI.text}</div>
        </div>
      </div>
    </div>

    <div class="weather-section">
      <h3 class="weather-section-title"><i class="fa-solid fa-clock"></i> Hourly Forecast</h3>
      <div class="hourly-scroll">${hourlyHTML}</div>
    </div>

    <div class="weather-section">
      <h3 class="weather-section-title"><i class="fa-solid fa-calendar-week"></i> 7-Day Forecast</h3>
      <div class="forecast-list">${daysHTML}</div>
    </div>
  `;


}




// sun times

function fetchSunTimes(lat, lng, city, date) {

  if (!date) {

    let today = new Date();
    let year = today.getFullYear();
    let month = String(today.getMonth() + 1).padStart(2, "0"); 
    let day = String(today.getDate()).padStart(2, "0");
    date = `${year}-${month}-${day}`;
  }




  let url = `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${date}&formatted=0`;
  let container = document.getElementById("sun-times-content");
  container.innerHTML = "<p>Loading sun times...</p>";


  fetch(url)
    .then(res => res.json())
    .then(data => {
      if (!data.results) {
        container.innerHTML = "<p>No data available.</p>";
        return;
      }
      renderSunTimes(data.results, container, city);
    })
    .catch(err => {
      console.error(err);
      container.innerHTML = "<p>Error loading sun times.</p>";
    });
}




function renderSunTimes(results, container, city) {
  let formatTime = t => new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: true });
  let dateObj = new Date(results.sunrise);

  let sunData = {
    city,
    date: dateObj.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" }),
    dawn: formatTime(results.civil_twilight_begin),
    sunrise: formatTime(results.sunrise),
    noon: formatTime(results.solar_noon),
    sunset: formatTime(results.sunset),
    dusk: formatTime(results.civil_twilight_end),
    dayLength: `${Math.floor(results.day_length / 3600)}h ${Math.floor((results.day_length % 3600) / 60)}m`,
    daylightPercent: ((results.day_length / 86400) * 100).toFixed(1)
  };



  let timesArray = [
    { label: "Dawn", time: sunData.dawn, icon: "fa-moon", sub: "Civil Twilight", cls: "dawn" },
    { label: "Sunrise", time: sunData.sunrise, icon: "fa-sun", sub: "Golden Hour Start", cls: "sunrise" },
    { label: "Solar Noon", time: sunData.noon, icon: "fa-sun", sub: "Sun at Highest", cls: "noon" },
    { label: "Sunset", time: sunData.sunset, icon: "fa-sun", sub: "Golden Hour End", cls: "sunset" },
    { label: "Dusk", time: sunData.dusk, icon: "fa-moon", sub: "Civil Twilight", cls: "dusk" },
    { label: "Day Length", time: sunData.dayLength, icon: "fa-hourglass-half", sub: "Total Daylight", cls: "daylight" }
  ];




  container.innerHTML = `
    <div class="sun-main-card">
      <div class="sun-main-header">
        <div class="sun-location">
          <h2><i class="fa-solid fa-location-dot"></i> ${sunData.city}</h2>
          <p>Sun times for your selected location</p>
        </div>
        <div class="sun-date-display">
          <div class="date">${sunData.date}</div>
          <div class="day">${dateObj.toLocaleDateString(undefined, { weekday: "long" })}</div>
        </div>
      </div>



      <div class="sun-times-grid">
        ${timesArray.map(t => `
          <div class="sun-time-card ${t.cls}">
            <div class="icon"><i class="fa-solid ${t.icon}"></i></div>
            <div class="label">${t.label}</div>
            <div class="time">${t.time}</div>
            <div class="sub-label">${t.sub}</div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}


let dashboardButtons = document.querySelectorAll(".dashboard");



dashboardButtons.forEach(btn => {
  btn.addEventListener("click", function () {
    document.getElementById("dashboard-view").classList.add("active");
    document.querySelectorAll(".DeleteActive").forEach(i => i.classList.remove("active"));
    document.querySelectorAll("#dashboard").forEach(i => i.classList.add("active"));
  });

});
