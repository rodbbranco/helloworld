"use client";

import { useRef, useEffect } from "react";
import { gsap } from "@/lib/gsapConfig";

interface WidgetProps {
  label: string;
  children: React.ReactNode;
  delayIndex?: number;
}

export default function Widget({ label, children, delayIndex = 0 }: WidgetProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Ambient border pulse
    el.style.animation = `borderPulse 4s infinite`;
    el.style.animationDelay = `${delayIndex * 0.5}s`;

    const handleMouseEnter = () => {
      gsap.to(el, { borderColor: "var(--color-green-mid)", boxShadow: "0 0 20px rgba(57,168,57,0.15)", duration: 0.2 });
      gsap.to(".widget-panel", { opacity: 0.6, duration: 0.2 });
      gsap.to(el, { opacity: 1, duration: 0.2, overwrite: "auto" });
    };
    const handleMouseLeave = () => {
      gsap.to(el, { borderColor: "var(--color-border)", boxShadow: "none", duration: 0.3 });
      gsap.to(".widget-panel", { opacity: 1, duration: 0.3 });
    };

    el.addEventListener("mouseenter", handleMouseEnter);
    el.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      el.removeEventListener("mouseenter", handleMouseEnter);
      el.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [delayIndex]);

  return (
    <div 
      ref={ref} 
      className="widget-panel border flex flex-col justify-between p-4 bg-bg-panel min-h-[140px] opacity-0 translate-y-3"
      style={{ borderColor: "var(--border)" }}
    >
      <div className="flex-1 flex flex-col justify-center">
        {children}
      </div>
      <div className="text-xs uppercase tracking-widest text-green-dim mt-4">
        {label}
      </div>
    </div>
  );
}
