"use client";

import {useEffect, useRef} from "react";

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
