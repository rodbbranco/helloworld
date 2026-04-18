"use client";

import { useEffect, useRef, useState } from "react";
import Widget from "./Widget";
import { gsap } from "@/lib/gsapConfig";

export default function PingWidget({ delayIndex }: { delayIndex: number }) {
  const [ping, setPing] = useState<number | null>(null);
  const barsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let mounted = true;
    const measurePing = async () => {
      const start = performance.now();
      try {
        await fetch("https://www.google.com/favicon.ico", { mode: "no-cors", cache: "no-store" });
      } catch {}
      const end = performance.now();
      
      if (mounted) {
        setPing(Math.round(end - start));
      }
    };

    measurePing();
    const interval = setInterval(measurePing, 30000); // refresh every 30s
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (ping !== null && barsRef.current.length > 0) {
      // Refresh animation
      const tl = gsap.timeline();
      tl.to(barsRef.current, { height: 0, duration: 0.15 });
      tl.to(barsRef.current, {
        height: (i) => ["20%", "35%", "50%", "70%", "100%"][i],
        duration: 0.2,
        stagger: 0.06,
        ease: "back.out(1.2)",
      });
    }
  }, [ping]);

  const getStatus = () => {
    if (ping === null) return { text: "MEASURING", color: "text-green-dim", activeBars: 0 };
    if (ping < 100) return { text: "OPTIMAL", color: "text-green-main", activeBars: 5 };
    if (ping < 200) return { text: "FAIR", color: "text-green-mid", activeBars: 3 };
    if (ping < 300) return { text: "DEGRADED", color: "text-amber", activeBars: 2 };
    return { text: "CRITICAL", color: "text-red", activeBars: 1 };
  };

  const status = getStatus();

  return (
    <Widget label="// NETWORK STATUS" delayIndex={delayIndex}>
      <div className="flex items-end gap-4 h-[40px]">
        {/* Signal Bars */}
        <div className="flex gap-1 items-end h-full w-[40px]">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              ref={(el) => { barsRef.current[i] = el; }}
              className={`w-1.5 opacity-${i < status.activeBars ? "100" : "20"}`}
              style={{ 
                height: ["20%", "35%", "50%", "70%", "100%"][i],
                backgroundColor: "currentColor" 
              }}
            />
          ))}
        </div>
        <div>
          <div className="text-green-main text-2xl font-bold">
            {ping !== null ? `${ping}ms` : "--ms"}
          </div>
          <div className={`text-sm uppercase font-bold tracking-widest ${status.color}`}>
            [{status.text}]
          </div>
        </div>
      </div>
    </Widget>
  );
}
