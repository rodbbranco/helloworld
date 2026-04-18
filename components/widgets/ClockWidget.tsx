"use client";

import { useClock } from "@/hooks/useClock";
import { useValueFlash } from "@/hooks/useValueFlash";
import { useRef } from "react";
import Widget from "./Widget";

const Digit = ({ value, isChanged }: { value: string, isChanged: boolean }) => {
  const ref = useRef<HTMLSpanElement>(null);
  useValueFlash(isChanged ? value : null, ref);
  
  return (
    <span ref={ref} className="inline-block w-[0.6em] text-center">
      {value}
    </span>
  );
};

export default function ClockWidget({ delayIndex }: { delayIndex: number }) {
  const time = useClock();
  const prevTime = useRef<Date | null>(time);
  
  if (!time) {
    return (
      <Widget label="// SYSTEM TIME" delayIndex={delayIndex}>
        <div className="text-4xl text-green-dim">--:--:--</div>
      </Widget>
    );
  }

  const h = time.getHours().toString().padStart(2, "0");
  const m = time.getMinutes().toString().padStart(2, "0");
  const s = time.getSeconds().toString().padStart(2, "0");

  const pTime = prevTime.current || time;
  const prevH = pTime.getHours().toString().padStart(2, "0");
  const prevM = pTime.getMinutes().toString().padStart(2, "0");
  const prevS = pTime.getSeconds().toString().padStart(2, "0");
  prevTime.current = time;

  return (
    <Widget label="// SYSTEM TIME" delayIndex={delayIndex}>
      <div className="text-4xl text-green-main tracking-tight font-bold">
        <Digit value={h[0]} isChanged={h[0] !== prevH[0]} />
        <Digit value={h[1]} isChanged={h[1] !== prevH[1]} />
        <span className="text-green-mid mx-0.5 animate-pulse">:</span>
        <Digit value={m[0]} isChanged={m[0] !== prevM[0]} />
        <Digit value={m[1]} isChanged={m[1] !== prevM[1]} />
        <span className="text-green-mid mx-0.5 animate-pulse">:</span>
        <Digit value={s[0]} isChanged={s[0] !== prevS[0]} />
        <Digit value={s[1]} isChanged={s[1] !== prevS[1]} />
      </div>
      <div className="text-xs text-green-mid mt-2 uppercase tracking-wide">
        {Intl.DateTimeFormat().resolvedOptions().timeZone.replace("_", " ")}
      </div>
    </Widget>
  );
}
