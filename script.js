
const $ = id => document.getElementById(id);

// Weather descriptions and icons
function getWeather(code) {
    if (code === 0) return { text: "Clear Sky", icon: "☀️", color: "#ffb52e", type: "sun" };
    if (code <= 2) return { text: "Partly Cloudy", icon: "🌤️", color: "#ffcc60", type: "sun" };
    if (code === 3) return { text: "Cloudy", icon: "☁️", color: "#9caec3", type: "cloud" };
    if ([45, 48].includes(code)) return { text: "Fog", icon: "🌫️", color: "#9caec3", type: "cloud" };
    if (code <= 57 && code >= 51) return { text: "Drizzle", icon: "🌦️", color: "#39bdf8", type: "rain" };
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code))
        return { text: "Rain", icon: "🌧️", color: "#238bff", type: "rain" };
    if ([71, 73, 75, 77, 85, 86].includes(code))
        return { text: "Snow", icon: "❄️", color: "#d9f6ff", type: "snow" };
    if ([95, 96, 99].includes(code))
        return { text: "Thunderstorm", icon: "⛈️", color: "#b17cff", type: "storm" };

    return { text: "Unknown", icon: "🌍", color: "#ffffff", type: "cloud" };
}

// Initialize date
$("currentDate").textContent = new Date().toLocaleDateString(
    "en-IN", { day: "2-digit", month: "short", year: "numeric" }
);

// Initialize 3D Earth
const globe = Globe()($("globeViz"))
    .globeImageUrl(
        "https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
    )
    .bumpImageUrl(
        "https://unpkg.com/three-globe/example/img/earth-topology.png"
    )
    .backgroundImageUrl(
        "https://unpkg.com/three-globe/example/img/night-sky.png"
    )
    .showAtmosphere(true)
    .atmosphereColor("#36bafa")
    .atmosphereAltitude(0.2)
    .pointsData([])
    .pointLat("lat")
    .pointLng("lng")
    .pointColor("color")
    .pointAltitude(0.09)
    .pointRadius(0.24)
    .pointLabel("label");

const controls = globe.controls();
controls.autoRotate = true;
controls.autoRotateSpeed = 0.35;
controls.enableDamping = true;
controls.dampingFactor = 0.08;

globe.pointOfView({
    lat: 15,
    lng: 75,
    altitude: 2.1
});

// Global weather locations
const cities = [
    { name: "Erode", country: "India", lat: 11.34, lng: 77.72 },
    { name: "Chennai", country: "India", lat: 13.08, lng: 80.27 },
    { name: "London", country: "UK", lat: 51.51, lng: -0.13 },
    { name: "New York", country: "USA", lat: 40.71, lng: -74.00 },
    { name: "Tokyo", country: "Japan", lat: 35.68, lng: 139.69 },
    { name: "Dubai", country: "UAE", lat: 25.20, lng: 55.27 },
    { name: "Sydney", country: "Australia", lat: -33.87, lng: 151.21 },
    { name: "Cape Town", country: "South Africa", lat: -33.92, lng: 18.42 }
];

let markers = [];
let selectedLocation = null;
let selectedWeather = null;
let selectedForecast = null;

// Fetch weather information
async function fetchWeather(lat, lng) {
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,surface_pressure` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
        `&timezone=auto&forecast_days=5`;

    const response = await fetch(url);

    if (!response.ok) throw new Error("Weather service unavailable.");

    return response.json();
}

// Hemisphere-based season information
function getSeason(lat) {
    const month = new Date().getMonth() + 1;

    if (Math.abs(lat) < 23.5) {
        return {
            name: "Tropical climate zone 🌴",
            description: "Monsoon and dry seasons vary by local region."
        };
    }

    const northern = lat > 0;

    if ([3, 4, 5].includes(month))
        return { name: northern ? "Spring 🌸" : "Autumn 🍂", description: "Seasonal transition period." };

    if ([6, 7, 8].includes(month))
        return { name: northern ? "Summer ☀️" : "Winter ❄️", description: "Season based on the local hemisphere." };

    if ([9, 10, 11].includes(month))
        return { name: northern ? "Autumn 🍂" : "Spring 🌸", description: "Seasonal transition period." };

    return { name: northern ? "Winter ❄️" : "Summer ☀️", description: "Season based on the local hemisphere." };
}

// Update current weather dashboard
function updateDashboard(data, location) {
    const current = data.current;
    const weather = getWeather(current.weather_code);


// Change natural climate background
const scene = document.getElementById("weatherScene");

document.body.classList.remove(
    "weather-sun",
    "weather-rain",
    "weather-cloud",
    "weather-storm",
    "weather-snow"
);

document.body.classList.add("weather-" + weather.type);

// Update natural landscape
const landscapeImages = {
    sun: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1920",
    rain: "https://images.unsplash.com/photo-1519692933481-e162a57d6721?w=1920",
    cloud: "https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=1920",
    storm: "https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=1920",
    snow: "https://images.unsplash.com/photo-1418985991508-e47386d96a71?w=1920"
};

document.querySelector(".scene-image").style.backgroundImage =
    `url("${landscapeImages[weather.type]}")`;


console.log("Current climate:", weather.type);

    const season = getSeason(location.lat);

    $("cityName").textContent =
        `${location.name}, ${location.country}`;

    $("temperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    $("condition").textContent = weather.text;
    $("weatherIcon").textContent = weather.icon;

    $("feels").textContent =
        `Feels like ${Math.round(current.apparent_temperature)}°C`;

    $("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    $("wind").textContent =
        `${current.wind_speed_10m} km/h`;

    $("rain").textContent =
        `${current.precipitation} mm`;

    $("pressure").textContent =
        `${Math.round(current.surface_pressure)} hPa`;

    $("latitude").textContent = location.lat.toFixed(3);
    $("longitude").textContent = location.lng.toFixed(3);

    $("season").textContent = season.name;
    $("seasonDescription").textContent = season.description;

    $("topTemperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    $("topHumidity").textContent =
        `${current.relative_humidity_2m}%`;

    $("topWind").textContent =
        `${current.wind_speed_10m} km/h`;

    // Weather insights
    $("rainInsight").textContent = `${current.precipitation} mm`;
    $("humidityInsight").textContent = `${current.relative_humidity_2m}%`;
    $("windInsight").textContent = `${current.wind_speed_10m} km/h`;

    $("rainBar").style.width =
        `${Math.min(current.precipitation * 10, 100)}%`;

    $("humidityBar").style.width =
        `${current.relative_humidity_2m}%`;

    $("windBar").style.width =
        `${Math.min(current.wind_speed_10m / 100 * 100, 100)}%`;

    $("systemMessage").textContent =
        `${weather.icon} ${weather.text} at ${location.name}. Weather data successfully updated.`;

    renderForecast(data.daily);

    selectedLocation = location;
    selectedWeather = data;
}

// Create five-day forecast
function renderForecast(daily) {
    const container = $("forecast");
    container.replaceChildren();

    daily.time.forEach((date, i) => {
        const weather = getWeather(daily.weather_code[i]);

        const day = document.createElement("div");
        day.className = "forecast-day";

        const dayName = document.createElement("span");
        dayName.className = "day";
        dayName.textContent = new Date(date + "T12:00:00")
            .toLocaleDateString("en-US", { weekday: "short" });

        const icon = document.createElement("span");
        icon.className = "icon";
        icon.textContent = weather.icon;
        icon.title = weather.text;

        const high = document.createElement("strong");
        high.textContent = `${Math.round(daily.temperature_2m_max[i])}°`;

        const low = document.createElement("small");
        low.textContent = `${Math.round(daily.temperature_2m_min[i])}° low`;

        day.append(dayName, icon, high, low);
        container.appendChild(day);
    });
}

// Load selected location
async function loadLocation(location) {
    $("systemMessage").textContent = "Connecting to weather service...";

    const data = await fetchWeather(location.lat, location.lng);

    updateDashboard(data, location);

    globe.pointOfView({
        lat: location.lat,
        lng: location.lng,
        altitude: 1.8
    }, 1200);

    $("cityInput").value = location.name;

    // Update selected marker
    markers = markers.map(marker => ({
        ...marker,
        radius: marker.name === location.name ? 0.38 : 0.24
    }));

    updateMarkers();
}

// Search city through Open-Meteo geocoding
async function searchCity(name) {
    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) throw new Error("Location search failed.");

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    const place = data.results[0];

    return {
        name: place.name,
        country: place.country || "Unknown",
        lat: place.latitude,
        lng: place.longitude
    };
}

// Global weather markers
async function loadGlobalWeather() {
    $("systemMessage").textContent = "Loading global weather locations...";

    const results = await Promise.allSettled(
        cities.map(async city => {
            const data = await fetchWeather(city.lat, city.lng);
            const weather = getWeather(data.current.weather_code);

            return {
                ...city,
                weather,
                temperature: data.current.temperature_2m
            };
        })
    );

    markers = results
        .filter(result => result.status === "fulfilled")
        .map(result => {
            const city = result.value;

            return {
                lat: city.lat,
                lng: city.lng,
                name: city.name,
                country: city.country,
                type: city.weather.type,
                color: city.weather.color,
                radius: 0.24,
                label: `${city.name}, ${city.country}: ${city.weather.icon} ${city.temperature}°C`
            };
        });

    $("locationCount").textContent = markers.length;
    $("globalLocations").textContent = markers.length;
    updateMarkers();
}

// Update visible markers according to selected layers
function updateMarkers() {
    const showRain = $("rainLayer").checked;
    const showSun = $("sunLayer").checked;
    const showCloud = $("cloudLayer").checked;

    const visible = markers.filter(marker => {
        if (marker.type === "rain" || marker.type === "storm" || marker.type === "snow")
            return showRain;

        if (marker.type === "sun")
            return showSun;

        return showCloud;
    });

    globe.pointsData(visible);
}

$("rainLayer").addEventListener("change", updateMarkers);
$("sunLayer").addEventListener("change", updateMarkers);
$("cloudLayer").addEventListener("change", updateMarkers);

// Select a global weather marker
// Center the Earth in the dashboard
globe.width($("globeViz").clientWidth);
globe.height($("globeViz").clientHeight);

globe.pointOfView({
    lat: 15,
    lng: 75,
    altitude: 2.5
}, 1000);

// Keep Earth centered when window resizes
window.addEventListener("resize", () => {
    globe.width($("globeViz").clientWidth);
    globe.height($("globeViz").clientHeight);
});

// Clicking the globe selects geographical coordinates
globe.onGlobeClick(({ lat, lng }) => {
    loadLocation({
        name: `${lat.toFixed(2)}°`,
        country: `${lng.toFixed(2)}° longitude`,
        lat,
        lng
    }).catch(error => alert(error.message));
});

// Search button
async function handleSearch() {
    const city = $("cityInput").value.trim();

    if (!city) {
        alert("Enter a city name.");
        return;
    }

    $("searchBtn").disabled = true;
    $("searchBtn").textContent = "WAIT...";

    try {
        const location = await searchCity(city);
        await loadLocation(location);
    } catch (error) {
        alert(error.message);
    } finally {
        $("searchBtn").disabled = false;
        $("searchBtn").textContent = "SEARCH";
    }
}

$("searchBtn").addEventListener("click", handleSearch);

$("cityInput").addEventListener("keydown", event => {
    if (event.key === "Enter") handleSearch();
});

// Earth rotation
$("rotateBtn").addEventListener("click", () => {
    controls.autoRotate = !controls.autoRotate;

    $("rotateBtn").textContent =
        controls.autoRotate ? "⟳ Rotation ON" : "▶ Rotation OFF";
});

// Zoom controls
$("zoomIn").addEventListener("click", () => {
    const view = globe.pointOfView();

    globe.pointOfView({
        ...view,
        altitude: Math.max(0.65, view.altitude * 0.75)
    }, 500);
});

$("zoomOut").addEventListener("click", () => {
    const view = globe.pointOfView();

    globe.pointOfView({
        ...view,
        altitude: Math.min(5, view.altitude * 1.3)
    }, 500);
});

// Reset Earth
$("resetBtn").addEventListener("click", () => {
    globe.pointOfView({
        lat: 15,
        lng: 75,
        altitude: 2.1
    }, 1000);
});

// Start the application
async function startWeatherVerse() {
    try {
        await loadGlobalWeather();

        await loadLocation({
            name: "Erode",
            country: "India",
            lat: 11.3410,
            lng: 77.7172
        });

    } catch (error) {
        $("systemMessage").textContent =
            "Weather service unavailable. Check your internet connection.";

        console.error(error);
    }
}

// TEMPORARY ANIMATION TEST
document.body.classList.add("weather-rain");


startWeatherVerse();
