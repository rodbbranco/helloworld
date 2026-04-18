"use client";

import Widget from "./Widget";
import { useClock } from "@/hooks/useClock";

export default function DateWidget({ delayIndex }: { delayIndex: number }) {
  const time = useClock();

  if (!time) {
    return (
      <Widget label="// CHRONOLOGICAL DATA" delayIndex={delayIndex}>
        <div className="text-xl text-green-dim">SYNCING...</div>
        <div className="text-sm text-green-dim tracking-widest mt-2">--</div>
      </Widget>
    );
  }
  
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
  const fullDate = time.toLocaleDateString("en-US", options).toUpperCase();
  
  const start = new Date(time.getFullYear(), 0, 0);
  const diff = (time.getTime() - start.getTime()) + ((start.getTimezoneOffset() - time.getTimezoneOffset()) * 60 * 1000);
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  
  const weekNumber = Math.ceil(dayOfYear / 7);
  
  const dayOfWeek = time.getDay();
  let daysToWeekend = "";
  if (dayOfWeek > 0 && dayOfWeek < 6) {
    daysToWeekend = `${6 - dayOfWeek} DAYS TO FREEDOM`;
  } else {
    daysToWeekend = "WEEKEND ACTIVATED";
  }

  return (
    <Widget label="// CHRONOLOGICAL DATA" delayIndex={delayIndex}>
      <div className="text-xl text-green-main font-bold mb-2">{fullDate}</div>
      <div className="text-sm text-green-mid">DAY {dayOfYear} OF {time.getFullYear() % 4 === 0 ? 366 : 365}</div>
      <div className="text-sm text-green-mid">WEEK {weekNumber}</div>
      <div className="text-sm text-green-bright mt-1">{daysToWeekend}</div>
    </Widget>
  );
}
