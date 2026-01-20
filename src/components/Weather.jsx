import { useEffect, useState } from "react";

const Weather = () => {
  const [weather, setWeather] = useState(null);
  const [value, setValue] = useState("");
  const [location, setLocation] = useState("");
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const now = new Date();
    setDate(now.toDateString());
    setTime({
      hour: now.getHours(),
      minute: now.getMinutes(),
    });
  }, []);

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const fetchWeatherByCoords = async (lat, lon) => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=f2d9936555fc8967d785cfe0f1a1bbcc`
      );

      if (!response.ok) throw new Error("Failed to fetch weather");

      const data = await response.json();
      console.log("Weather data:", data);
      setWeather(data);
      setLocation(data.name);

      setIsLoading(false);
    } catch (err) {
      console.error("Error fetching weather:", err);
      setLocation("Delhi");
      setIsLoading(false);
    }
  };

  useEffect(() => {
    console.log("Getting location...");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          console.log("Got coordinates:", latitude, longitude);
          fetchWeatherByCoords(latitude, longitude);
        },
        (error) => {
          console.error("Geolocation error:", error);
          setLocation("Delhi");
        }
      );
    } else {
      console.log("Geolocation not supported");
      setLocation("Delhi");
    }
  }, []);

  // Fetch weather by location name with smooth transitions
  const fetchWeatherData = async (locationName) => {
    try {
      setIsUpdating(true);
      await delay(300);

      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${locationName}&units=metric&appid=f2d9936555fc8967d785cfe0f1a1bbcc`
      );

      if (!response.ok) {
        throw new Error("Location not found");
      }

      const data = await response.json();
      console.log("Updated weather data:", data);
      setWeather(data);

      setIsUpdating(false);
    } catch (err) {
      console.error("Error updating weather:", err);
      alert("Location not found. Please try again.");
      setIsUpdating(false);
    }
  };

  // Effect for location changes (when user searches)
  useEffect(() => {
    if (!location || isLoading) return;
    console.log("Fetching weather for:", location);
    fetchWeatherData(location);
  }, [location]);

  const handleChange = (e) => {
    setValue(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim()) {
      setLocation(value.trim());
      setValue("");
    }
  };

  // Get weather condition for gradient
  const weatherCondition = weather?.weather?.[0]?.main || "Clear";

  console.log("Rendering - isLoading:", isLoading, "weather:", weather);

  return (
    <div
      className={`container ${isUpdating ? "updating" : ""}`}
      data-weather={weatherCondition}
    >
      {isLoading ? (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Getting your location...</p>
        </div>
      ) : (
        <>
          {/* LEFT HALF */}
          <div className="left-half">
            <h2 className="app-title">Weather App</h2>

            <div className={`left-half-inner ${isUpdating ? "updating" : ""}`}>
              <h1>
                {weather?.main?.temp
                  ? `${Math.round(weather.main.temp)}.${Math.round(
                      (weather.main.temp % 1) * 100
                    )
                      .toString()
                      .padStart(2, "0")}°`
                  : "22.05°"}
              </h1>
              <div className="lh-inner">
                <p>{location || "Delhi"}</p>
                <p>{date || "Loading..."}</p>
                {time && (
                  <p className="time-display">
                    {time.hour.toString().padStart(2, "0")}:
                    {time.minute.toString().padStart(2, "0")}
                  </p>
                )}
              </div>
            </div>

            <div className={`temperature ${isUpdating ? "updating" : ""}`}>
              {weather?.weather?.[0]?.icon && (
                <div className="weather-icon-container">
                  <img
                    src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@4x.png`}
                    alt={weather.weather[0].description}
                    className="weather-icon"
                  />
                  <p className="weather-description">
                    {weather.weather[0].description.charAt(0).toUpperCase() +
                      weather.weather[0].description.slice(1)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT HALF */}
          <div className="right-half">
            {/* Search Form */}
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Search Location"
                value={value}
                onChange={handleChange}
              />
              <button type="submit">Search</button>
            </form>

            {/* Weather Details Header */}
            <div className="weather-details-header">
              <p>Weather Details...</p>
            </div>

            {/* Temperature Max */}
            <div className={`weather-detail ${isUpdating ? "updating" : ""}`}>
              <p>Temp max</p>
              <span>
                <p>
                  {weather?.main?.temp_max
                    ? `${Math.round(weather.main.temp_max)}°`
                    : "22°"}
                </p>
                <span>🌡️</span>
              </span>
            </div>

            {/* Temperature Min */}
            <div className={`weather-detail ${isUpdating ? "updating" : ""}`}>
              <p>Temp min</p>
              <span>
                <p>
                  {weather?.main?.temp_min
                    ? `${Math.round(weather.main.temp_min)}°`
                    : "22°"}
                </p>
                <span>🌡️</span>
              </span>
            </div>

            {/* Humidity */}
            <div className={`weather-detail ${isUpdating ? "updating" : ""}`}>
              <p>Humidity</p>
              <span>
                <p>
                  {weather?.main?.humidity
                    ? `${weather.main.humidity}%`
                    : "40%"}
                </p>
                <span>💧</span>
              </span>
            </div>

            {/* Wind Speed */}
            <div className={`weather-detail ${isUpdating ? "updating" : ""}`}>
              <p>Wind</p>
              <span>
                <p>
                  {weather?.wind?.speed
                    ? `${(weather.wind.speed * 3.6).toFixed(2)}km/h`
                    : "4.63km/h"}
                </p>
                <span>💨</span>
              </span>
            </div>

            {/* Weather Type */}
            <div className={`weather-detail ${isUpdating ? "updating" : ""}`}>
              <p>Weather Type</p>
              <span>
                <p>{weather?.weather?.[0]?.main || "Haze"}</p>
                <span>☁️</span>
              </span>
            </div>

            {/* Feels Like */}
            <div className={`weather-detail ${isUpdating ? "updating" : ""}`}>
              <p>Feels Like</p>
              <span>
                <p>
                  {weather?.main?.feels_like
                    ? `${Math.round(weather.main.feels_like)}°`
                    : "22°"}
                </p>
                <span>🌡️</span>
              </span>
            </div>

            {/* Pressure */}
            <div className={`weather-detail ${isUpdating ? "updating" : ""}`}>
              <p>Pressure</p>
              <span>
                <p>
                  {weather?.main?.pressure
                    ? `${weather.main.pressure} hPa`
                    : "1013 hPa"}
                </p>
                <span>📊</span>
              </span>
            </div>

            <div className={`weather-detail ${isUpdating ? "updating" : ""}`}>
              <p>Visibility</p>
              <span>
                <p>
                  {weather?.visibility
                    ? `${(weather.visibility / 1000).toFixed(1)} km`
                    : "10 km"}
                </p>
                <span>👁️</span>
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Weather;