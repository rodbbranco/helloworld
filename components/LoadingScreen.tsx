"use client";

import React, {useEffect, useRef, useState} from "react";
import {gsap} from "@/lib/gsapConfig";
import {useGSAP} from "@gsap/react";

interface LoadingScreenProps {
  isReady: boolean;
  onDismiss: () => void;
}

export default function LoadingScreen({ isReady, onDismiss }: LoadingScreenProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textWrapperRef = useRef<HTMLDivElement>(null);
  const scanSweepRef = useRef<HTMLDivElement>(null);
  const [dismissTriggered, setDismissTriggered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Status lines logic
  const lines: Array<{ text: string; dots: string; ok: string | false }> = [
    { text: "> scanning for signal ", dots: "............ ", ok: false },
    { text: "> frequency locked    ", dots: "        ", ok: "[OK]" },
    { text: "> acquiring user context ", dots: "......... ", ok: false },
    { text: "> context confirmed   ", dots: "        ", ok: "[OK]" },
    { text: "> loading operative modules ", dots: "...... ", ok: false },
    { text: "> all systems nominal ", dots: "        ", ok: "[OK]" },
  ];

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const triggerDismiss = React.useCallback(() => {
    if (dismissTriggered || !containerRef.current) return;
    setDismissTriggered(true);

    if (reducedMotion) {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.2,
        onComplete: onDismiss,
      });
    } else {
      // Glitch and collapse
      const tl = gsap.timeline({ onComplete: onDismiss });
      
      tl.to(containerRef.current, { skewX: 2, duration: 0.035 })
        .to(containerRef.current, { skewX: -2, duration: 0.035 })
        .to(containerRef.current, { skewX: 2, duration: 0.035 })
        .to(containerRef.current, { skewX: 0, duration: 0.035 })
        .to(containerRef.current, {
           clipPath: "inset(49% 0 49% 0)",
           duration: 0.18,
           ease: "power2.inOut"
        })
        .to(containerRef.current, {
           clipPath: "inset(50% 0 50% 0)",
           duration: 0,
        });
    }
  }, [dismissTriggered, onDismiss, reducedMotion]);

  useGSAP(() => {
    if (!containerRef.current || !textWrapperRef.current) return;

    // Corner brackets animation
    if (!reducedMotion) {
      gsap.fromTo(
        ".loading-corner",
        {
          inset: "-20px", 
        },
        {
          inset: "32px",
          duration: 0.6,
          ease: "power2.out",
        }
      );
    }

    // Text sequence
    const tl = gsap.timeline();
    const speedMultiplier = reducedMotion ? 0.5 : 1; // 2x speed if reduced motion
    const baseSpeed = 0.018; // 18ms per character
    
    // Header
    const headerEl = textWrapperRef.current.querySelector(".loading-header");
    tl.to(headerEl, {
      text: "HELLONEWWORLD OS",
      duration: "HELLONEWWORLD OS".length * baseSpeed * speedMultiplier,
      ease: "none",
    });

    const linesEls = textWrapperRef.current.querySelectorAll(".loading-line");
    
    linesEls.forEach((el, i) => {
      const lineData = lines[i];
      const textSpan = el.querySelector(".line-text");
      const dotsSpan = el.querySelector(".line-dots");
      const okSpan = el.querySelector(".line-ok");
      const cursor = el.querySelector(".cursor");

      tl.call(() => { gsap.set(cursor, { display: "inline-block" }); });

      tl.to(textSpan, {
        text: lineData.text,
        duration: lineData.text.length * baseSpeed * speedMultiplier,
        ease: "none",
      });

      tl.to(dotsSpan, {
        text: lineData.dots,
        duration: lineData.dots.length * baseSpeed * speedMultiplier,
        ease: "none",
      });

      tl.call(() => {
        if (lineData.ok) {
          gsap.set(okSpan, { display: "inline", text: lineData.ok });
        }
        gsap.set(cursor, { display: "none" });
      });
    });

  }, { scope: containerRef, dependencies: [reducedMotion] });

  // Minimum display time is handled below by mountTime and animDone

  const mountTime = useRef(performance.now());
  const [animDone, setAnimDone] = useState(false);

  useEffect(() => {
    const elapsed = performance.now() - mountTime.current;
    if (isReady && animDone) {
      const remaining = Math.max(0, 3700 - elapsed);
      const timer = setTimeout(() => {
        triggerDismiss();
      }, remaining);
      return () => clearTimeout(timer);
    }
  }, [isReady, animDone, triggerDismiss]);
  
  // Track animation done
  useEffect(() => {
      // Just set anim done when timeline finishes. But we can just use a timeout of 3500ms for safety?
      // "all lines complete ~3500ms". We can just set a fixed timeout of 3500ms since we know the text lengths and speeds.
      // 16 char + 6 * (~35 chars) = 226 chars. 226 * 18ms = 4068ms? 
      // The prompt actually states: "~3500ms — All lines complete. 3700ms - If app is ready: trigger dismiss."
      // So let's just use a fixed 3700ms timeout that triggers if isReady
      const timer = setTimeout(() => {
          setAnimDone(true);
      }, reducedMotion ? 1850 : 3700);
      return () => clearTimeout(timer);
  }, [reducedMotion]);

  // Frequency Scanner Canvas Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    let animationFrameId: number;
    let startTime = performance.now();
    const duration = 2500; // 2.5 seconds to lock
    
    const render = (time: number) => {
      const elapsed = time - startTime;
      let progress = Math.min(elapsed / duration, 1);
      
      // Update canvas dimensions
      const width = containerRef.current?.offsetWidth || window.innerWidth;
      const height = containerRef.current?.offsetHeight || window.innerHeight;
      
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      
      const centerY = height / 2;
      ctx.clearRect(0, 0, width, height);
      
      ctx.beginPath();
      ctx.strokeStyle = "rgba(77, 255, 77, 0.4)"; // #4dff4d at 40%
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "#4dff4d";
      ctx.shadowBlur = 6;
      
      const frequency = 0.02;
      const amplitude = 100;
      
      for (let x = 0; x < width; x++) {
        const noiseAmt = (1 - progress) * (Math.random() - 0.5) * 80;
        const wave = Math.sin(x * frequency + time * 0.005) * amplitude * (1 - progress * 0.7);
        const y = centerY + wave + noiseAmt * (1 - progress);
        
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      
      animationFrameId = requestAnimationFrame(render);
    };
    
    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [reducedMotion]);

  // Static line for reduced motion
  useEffect(() => {
    if (!reducedMotion || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const width = containerRef.current?.offsetWidth || window.innerWidth;
    const height = containerRef.current?.offsetHeight || window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    ctx.beginPath();
    ctx.strokeStyle = "rgba(77, 255, 77, 0.4)"; 
    ctx.lineWidth = 1.5;
    ctx.shadowColor = "#4dff4d";
    ctx.shadowBlur = 6;
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
  }, [reducedMotion]);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-[100] bg-[#050a05] flex items-center justify-center overflow-hidden"
    >
      {/* Corner Brackets */}
      {!reducedMotion && (
        <div className="absolute inset-0 pointer-events-none">
           <div className="corner loading-corner absolute top-[32px] left-[32px] w-6 h-6 border-l border-t border-[var(--green-dim)]" />
           <div className="corner loading-corner absolute top-[32px] right-[32px] w-6 h-6 border-r border-t border-[var(--green-dim)]" />
           <div className="corner loading-corner absolute bottom-[32px] left-[32px] w-6 h-6 border-l border-b border-[var(--green-dim)]" />
           <div className="corner loading-corner absolute bottom-[32px] right-[32px] w-6 h-6 border-r border-b border-[var(--green-dim)]" />
        </div>
      )}
      {reducedMotion && (
        <div className="absolute inset-8 pointer-events-none">
           <div className="absolute top-0 left-0 w-6 h-6 border-l border-t border-[var(--green-dim)]" />
           <div className="absolute top-0 right-0 w-6 h-6 border-r border-t border-[var(--green-dim)]" />
           <div className="absolute bottom-0 left-0 w-6 h-6 border-l border-b border-[var(--green-dim)]" />
           <div className="absolute bottom-0 right-0 w-6 h-6 border-r border-b border-[var(--green-dim)]" />
        </div>
      )}

      {/* Layer 1 - Frequency Scanner */}
      <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none" />

      {/* Layer 4 - Scan Line Sweep */}
      {!reducedMotion && (
          <div 
            ref={scanSweepRef}
            className="absolute left-0 right-0 h-[1px] opacity-60 z-10 animate-scanSweep"
            style={{
              background: "linear-gradient(90deg, transparent, #4dff4d, transparent)",
            }}
          />
      )}

      {/* Layer 2 - Status Lines */}
      <div 
        ref={textWrapperRef}
        className="relative z-20 w-full max-w-[480px] p-4 font-mono text-[var(--green-mid)] text-sm flex flex-col gap-1"
      >
        <div className="loading-header font-bold text-[1.1rem] tracking-[0.3em] text-[var(--green-bright)] mb-4 h-6 uppercase" />
        
        {lines.map((line, i) => (
          <div key={i} className="loading-line h-5 flex whitespace-pre">
            <span className="line-text" style={{ color: "var(--green-mid)" }}></span>
            <span className="line-dots" style={{ color: "var(--green-dim)" }}></span>
            <span className="line-ok text-shadow-sm shadow-[#4dff4d] text-[var(--green-main)] hidden ml-auto"></span>
            <span className="cursor text-[var(--green-main)] ml-1 hidden animate-pulse">█</span>
          </div>
        ))}
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scanSweep {
          0%   { top: 0%; opacity: 0.6; }
          90%  { opacity: 0.6; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scanSweep {
          animation: scanSweep 1.8s linear forwards;
        }
      `}} />
    </div>
  );
}
