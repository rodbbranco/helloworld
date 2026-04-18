"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { getQuoteForDay } from "@/lib/getQuote";
import Widget from "./Widget";
import { gsap } from "@/lib/gsapConfig";

export default function QuoteWidget({ delayIndex }: { delayIndex: number }) {
  const quoteRef = useRef<HTMLDivElement>(null);
  
  const quote = useMemo(() => {
    const time = new Date();
    const start = new Date(time.getFullYear(), 0, 0);
    const diff = (time.getTime() - start.getTime()) + ((start.getTimezoneOffset() - time.getTimezoneOffset()) * 60 * 1000);
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
    return getQuoteForDay(dayOfYear);
  }, []);

  useEffect(() => {
    if (!quoteRef.current) return;
    
    // Typewriter effect
    const tl = gsap.timeline();
    tl.to(quoteRef.current, { 
      text: "> " + quote, 
      duration: quote.length * 0.028, 
      ease: "none",
      delay: 4.5 // wait for boot sequence to finish
    });

    tl.to(quoteRef.current, {
      textShadow: "0 0 24px var(--color-green-main)",
      duration: 0.6,
      ease: "power1.inOut"
    });
    tl.to(quoteRef.current, {
      textShadow: "0 0 8px var(--color-green-main)",
      duration: 0.6,
      ease: "power1.inOut"
    });
  }, [quote]);

  return (
    <Widget label="// DAILY OPERATIVE BRIEFING" delayIndex={delayIndex}>
      <div 
        ref={quoteRef} 
        className="text-lg md:text-2xl text-green-bright italic cursor-blink min-h-[4rem]"
      >
        <span className="text-transparent selection:text-transparent select-none">&gt; {quote.replace(/./g, "\u00a0")}</span>
      </div>
      <div className="text-xs text-green-dim mt-4 uppercase">
        // STATIC TRANSMISSION. RECALIBRATES DAILY.
      </div>
    </Widget>
  );
}
