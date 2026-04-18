"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, TextPlugin } from "@/lib/gsapConfig";

interface BootSequenceProps {
  onComplete: () => void;
}

export default function BootSequence({ onComplete }: BootSequenceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const biosRef = useRef<HTMLDivElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<"bios" | "log" | "done">("bios");

  useEffect(() => {
    // Check reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setPhase("done");
        onComplete();
      },
    });

    // Phase 1: BIOS
    tl.to(biosRef.current, { opacity: 1, duration: 0 });
    tl.to(biosRef.current, { opacity: 0, duration: 0, delay: 0.8 });

    // Phase 2: Log
    tl.call(() => setPhase("log"));

    const lines = [
      { text: "> KERNEL LOADING ............. [OK]", color: "var(--color-green-mid)" },
      { text: "> MOUNTING FILESYSTEM ......... [OK]", color: "var(--color-green-mid)" },
      { text: "> INITIALIZING NETWORK ........ [OK]", color: "var(--color-green-mid)" },
      { text: "> DETECTING HARDWARE .......... [OK]", color: "var(--color-green-mid)" },
      { text: "> LOADING USER PROFILE ........ [OK]", color: "var(--color-green-mid)" },
      { text: "> CALIBRATING MATRIX FEED ..... [OK]", color: "var(--color-green-mid)" },
      { text: "> WARMING UP AI SUBSYSTEM ..... [OK]", color: "var(--color-green-mid)" },
      { text: "> HACKERHOME v1.0.0 ........... [ONLINE]", color: "var(--color-green-mid)" },
    ];

    lines.forEach((line) => {
      const el = document.createElement("div");
      el.style.color = line.color;
      logRef.current?.appendChild(el);
      // Rough typing speed approx 12-22ms per char
      const duration = line.text.length * 0.015;
      tl.to(el, { text: line.text, duration, ease: "none" });
    });

    tl.to({}, { duration: 0.4 }); // Pause

    tl.call(() => {
      const final = document.createElement("div");
      final.style.color = "var(--color-green-bright)";
      final.style.textShadow = "0 0 16px var(--color-green-main)";
      final.style.marginTop = "1rem";
      logRef.current?.appendChild(final);
      tl.to(final, { text: "> WELCOME, OPERATIVE. SYSTEM IS YOURS.", duration: 0.03 * 38, ease: "none" });
    });

    // Phase 3: Transition Glitch
    tl.to(containerRef.current, { skewX: 2, duration: 0.05, delay: 0.2 });
    tl.to(containerRef.current, { skewX: -2, duration: 0.05 });
    tl.to(containerRef.current, { skewX: 2, duration: 0.05 });
    tl.to(containerRef.current, { skewX: 0, duration: 0.05 });
    tl.to(containerRef.current, {
      clipPath: "inset(48% 0 48% 0)",
      duration: 0.2,
      ease: "power2.in",
    });
    tl.to(containerRef.current, {
      clipPath: "inset(50% 0 50% 0)",
      duration: 0,
      opacity: 0,
    });

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  if (phase === "done") return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-bg text-green-main flex flex-col justify-center px-8 font-mono text-lg uppercase clip-path-full"
      style={{ clipPath: "inset(0 0 0 0)" }}
    >
      {phase === "bios" && (
        <div ref={biosRef} className="text-white text-center opacity-0">
          <div>HACKERHOME BIOS v2.4.1</div>
          <div>Copyright (C) 2026 — No Rights Reserved</div>
          <div>RAM CHECK: 640K ... OK</div>
        </div>
      )}
      {phase === "log" && (
        <div ref={logRef} className="flex flex-col gap-1 w-full max-w-2xl mx-auto h-full justify-center" />
      )}
    </div>
  );
}
