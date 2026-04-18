import { useState, useEffect } from "react";

export interface WeatherData {
  temp: number;
  conditionCode: number;
  city: string;
}

export function useWeather() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError("GEOLOCATION UNAVAILABLE");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Fetch Weather
          const weatherRes = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
          );
          if (!weatherRes.ok) throw new Error("WEATHER API FAIL");
          const weatherData = await weatherRes.json();
          
          // Reverse Geocode
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          let city = "UNKNOWN LOCATION";
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            city = geoData.address.city || geoData.address.town || geoData.address.village || "UNKNOWN REGION";
          }
          
          setWeather({
            temp: weatherData.current_weather.temperature,
            conditionCode: weatherData.current_weather.weathercode,
            city: city.toUpperCase()
          });
        } catch (e: any) {
          setError(e.message || "WEATHER SYNC ERROR");
        }
      },
      (err) => {
        setError("LOCATION DENIED");
      }
    );
  }, []);

  return { weather, error };
}
