"use client";

import { useBattery } from "@/hooks/useBattery";
import Widget from "./Widget";
import { useValueFlash } from "@/hooks/useValueFlash";
import { useRef } from "react";

export default function BatteryWidget({ delayIndex }: { delayIndex: number }) {
  const { supported, level, charging } = useBattery();
  const valueRef = useRef<HTMLDivElement>(null);

  useValueFlash(Math.floor(level * 100), valueRef);

  if (!supported) {
    return (
      <Widget label="// POWER RESERVES" delayIndex={delayIndex}>
        <div className="text-sm text-green-dim">// BATTERY API UNAVAILABLE</div>
      </Widget>
    );
  }

  const pct = Math.floor(level * 100);
  const blocks = Math.round(level * 10);
  const bar = "█".repeat(blocks) + "░".repeat(10 - blocks);
  
  return (
    <Widget label="// POWER RESERVES" delayIndex={delayIndex}>
      <div ref={valueRef} className="flex flex-col gap-1">
        <div className="text-2xl text-green-main tracking-widest font-bold">
          [{bar}] {pct}%
        </div>
        <div className={`text-sm tracking-widest font-bold uppercase ${charging ? "text-amber" : "text-green-mid"}`}>
          {charging ? "⚡ CHARGING" : "🔋 ON BATTERY"}
        </div>
      </div>
    </Widget>
  );
}
