"use client";

import { useWeather } from "@/hooks/useWeather";
import Widget from "./Widget";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsapConfig";

function getWeatherEmoji(code: number) {
  if (code === 0) return "☀️";
  if (code >= 1 && code <= 3) return "⛅";
  if (code >= 45 && code <= 48) return "🌫️";
  if (code >= 51 && code <= 67) return "🌧️";
  if (code >= 71 && code <= 77) return "❄️";
  if (code >= 80 && code <= 82) return "🌧️";
  if (code >= 95 && code <= 99) return "⛈️";
  return "🌤️";
}

export default function WeatherWidget({ delayIndex }: { delayIndex: number }) {
  const { weather, error } = useWeather();
  const widgetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error && widgetRef.current) {
      const tl = gsap.timeline();
      for (let i = 0; i < 4; i++) {
        tl.to(widgetRef.current, { skewX: 3, duration: 0.04 });
        tl.to(widgetRef.current, { skewX: -3, duration: 0.04 });
      }
      tl.to(widgetRef.current, { skewX: 0, duration: 0.04 });
    }
  }, [error]);

  if (error) {
    return (
      <div ref={widgetRef} className="h-full w-full [&>div]:h-full">
        <Widget label="// ATMOSPHERIC CONDITIONS" delayIndex={delayIndex}>
          <div className="text-red font-bold text-sm">ERR: {error}</div>
        </Widget>
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="h-full w-full [&>div]:h-full">
        <Widget label="// ATMOSPHERIC CONDITIONS" delayIndex={delayIndex}>
          <div className="text-green-dim cursor-blink text-sm">FETCHING...</div>
        </Widget>
      </div>
    );
  }

  return (
    <div ref={widgetRef} className="h-full w-full [&>div]:h-full">
      <Widget label="// ATMOSPHERIC CONDITIONS" delayIndex={delayIndex}>
        <div className="flex items-center gap-4">
          <div className="text-4xl">{getWeatherEmoji(weather.conditionCode)}</div>
          <div>
            <div className="text-3xl text-green-main font-bold">{weather.temp}°C</div>
            <div className="text-sm text-green-mid uppercase">{weather.city}</div>
          </div>
        </div>
      </Widget>
    </div>
  );
}
