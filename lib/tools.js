// Weather code descriptions from Open-Meteo
const weatherDescriptions = {
  0: 'Clear sky ☀️', 1: 'Mainly clear 🌤️', 2: 'Partly cloudy ⛅',
  3: 'Overcast ☁️', 45: 'Foggy 🌫️', 48: 'Rime fog 🌫️',
  51: 'Light drizzle 🌧️', 53: 'Drizzle 🌧️', 55: 'Dense drizzle 🌧️',
  61: 'Slight rain 🌦️', 63: 'Rain 🌧️', 65: 'Heavy rain 🌧️',
  71: 'Light snow 🌨️', 73: 'Snow 🌨️', 75: 'Heavy snow ❄️',
  77: 'Snow grains 🌨️', 80: 'Light showers 🌦️', 81: 'Showers 🌧️',
  82: 'Heavy showers ⛈️', 85: 'Snow showers 🌨️', 86: 'Heavy snow showers ❄️',
  95: 'Thunderstorm ⛈️', 96: 'Thunderstorm + hail ⛈️', 99: 'Severe thunderstorm ⛈️'
};

export const TOOLS_DEFINITION = [
  {
    type: "function",
    function: {
      name: "get_weather",
      description: "Get current weather conditions for a city including temperature, humidity, wind speed, and weather description.",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string", description: "The city name, e.g., 'London', 'New York', 'Mumbai'" }
        },
        required: ["city"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_forecast",
      description: "Get a multi-day weather forecast for a city.",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string", description: "The city name" },
          days: { type: "number", description: "Number of forecast days (1-7). Defaults to 3." }
        },
        required: ["city"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_timezone",
      description: "Get the current date/time and timezone information for a specific IANA timezone.",
      parameters: {
        type: "object",
        properties: {
          timezone: { type: "string", description: "IANA timezone identifier, e.g., 'America/New_York', 'Europe/London', 'Asia/Kolkata'" }
        },
        required: ["timezone"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_location_info",
      description: "Search for a city/location and get geographic info including coordinates, country, population, and elevation.",
      parameters: {
        type: "object",
        properties: {
          city: { type: "string", description: "City or location name to search for" }
        },
        required: ["city"]
      }
    }
  }
];

async function geocodeCity(city) {
  const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en`);
  const data = await res.json();
  if (!data.results || data.results.length === 0) throw new Error(`City "${city}" not found.`);
  return data.results[0];
}

async function getWeather({ city }) {
  const geo = await geocodeCity(city);
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${geo.latitude}&longitude=${geo.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation&timezone=auto`);
  const data = await res.json();
  const c = data.current;
  return { city: geo.name, country: geo.country || 'Unknown', temperature: `${c.temperature_2m}°C`, feels_like: `${c.apparent_temperature}°C`, humidity: `${c.relative_humidity_2m}%`, wind_speed: `${c.wind_speed_10m} km/h`, precipitation: `${c.precipitation} mm`, condition: weatherDescriptions[c.weather_code] || `Code ${c.weather_code}` };
}

async function getForecast({ city, days = 3 }) {
  days = Math.min(Math.max(1, days), 7);
  const geo = await geocodeCity(city);
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${geo.latitude}&longitude=${geo.longitude}&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum,wind_speed_10m_max&forecast_days=${days}&timezone=auto`);
  const data = await res.json();
  const d = data.daily;
  return { city: geo.name, country: geo.country || 'Unknown', days: d.time.map((date, i) => ({ date, high: `${d.temperature_2m_max[i]}°C`, low: `${d.temperature_2m_min[i]}°C`, condition: weatherDescriptions[d.weather_code[i]] || `Code ${d.weather_code[i]}`, precipitation: `${d.precipitation_sum[i]} mm`, max_wind: `${d.wind_speed_10m_max[i]} km/h` })) };
}

async function getTimezone({ timezone }) {
  const res = await fetch(`https://worldtimeapi.org/api/timezone/${encodeURIComponent(timezone)}`);
  if (!res.ok) {
    const listRes = await fetch('https://worldtimeapi.org/api/timezone');
    const allZones = await listRes.json();
    const matches = allZones.filter(z => z.toLowerCase().includes(timezone.toLowerCase())).slice(0, 5);
    throw new Error(`Timezone "${timezone}" not found. Try: ${matches.join(', ') || 'none'}`);
  }
  const data = await res.json();
  return { timezone: data.timezone, datetime: data.datetime, utc_offset: data.utc_offset, day_of_week: data.day_of_week, abbreviation: data.abbreviation, dst: data.dst };
}

async function getLocationInfo({ city }) {
  const geo = await geocodeCity(city);
  return { name: geo.name, country: geo.country || 'Unknown', country_code: geo.country_code || 'N/A', latitude: geo.latitude, longitude: geo.longitude, elevation: geo.elevation ? `${geo.elevation}m` : 'N/A', population: geo.population || 'N/A', timezone: geo.timezone || 'N/A', admin1: geo.admin1 || 'N/A' };
}

const toolExecutors = { get_weather: getWeather, get_forecast: getForecast, get_timezone: getTimezone, get_location_info: getLocationInfo };

export async function executeTool(name, args) {
  const executor = toolExecutors[name];
  if (!executor) throw new Error(`Unknown tool: ${name}`);
  return await executor(args);
}
