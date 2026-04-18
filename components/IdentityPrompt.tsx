"use client";

import { useEffect, useRef, useState } from "react";
import { useUsername } from "@/hooks/useUsername";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { gsap, TextPlugin } from "@/lib/gsapConfig";

export default function IdentityPrompt() {
  const { isFirstVisit, saveName, skipName } = useUsername();
  const [name, setName] = useState("");
  const titleRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Only open if it's the first visit and after boot sequence (boot takes 4.2s usually, let's delay 4.5s)
    if (isFirstVisit) {
      const timer = setTimeout(() => setIsOpen(true), 4500);
      return () => clearTimeout(timer);
    }
  }, [isFirstVisit]);

  useEffect(() => {
    if (isOpen && titleRef.current) {
      gsap.to(titleRef.current, { text: "> IDENTITY VERIFICATION REQUIRED", duration: 1, ease: "none" });
    }
  }, [isOpen]);

  const handleClose = () => {
    if (containerRef.current) {
      gsap.to(containerRef.current, {
        clipPath: "inset(48% 0 48% 0)",
        duration: 0.15,
        onComplete: () => {
          gsap.to(containerRef.current, { opacity: 0, duration: 0.05, onComplete: () => setIsOpen(false) });
        }
      });
    }
  };

  const onConfirm = () => {
    if (!name.trim()) skipName();
    else saveName(name);
    handleClose();
  };

  const onSkip = () => {
    skipName();
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <Dialog open={true} onOpenChange={(open) => { if (!open) onSkip(); }}>
      <DialogContent 
        ref={containerRef}
        showCloseButton={false}
        className="sm:max-w-md bg-bg-panel border-green-mid border shadow-none rounded-none text-green-main font-mono"
        style={{ clipPath: "inset(0 0 0 0)" }}

      >
        <DialogTitle className="sr-only">Identity Verification</DialogTitle>
        <div className="flex flex-col gap-6 font-mono p-2">
          <div ref={titleRef} className="h-6 text-green-bright text-lg"></div>
          
          <div className="flex flex-col gap-2">
            <label className="text-green-dim uppercase">OPERATIVE NAME (optional):</label>
            <div className="flex items-center gap-2">
              <span className="text-green-dim">&gt;</span>
              <Input 
                autoFocus
                maxLength={20}
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && onConfirm()}
                className="border-none focus-visible:ring-0 px-0 h-6 rounded-none bg-transparent text-green-main shadow-none placeholder:text-green-dim cursor-blink"
                placeholder=""
              />
            </div>
          </div>

          <div className="flex gap-4 mt-4 uppercase">
            <button
              onClick={onConfirm}
              className={`hover:text-green-bright hover:underline ${!name.trim() ? "opacity-50" : ""}`}
            >
              [ CONFIRM ]
            </button>
            <button onClick={onSkip} className="hover:text-green-bright hover:underline">
              [ REMAIN ANONYMOUS ]
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
