"use client";

import { useEffect, useState, useRef } from "react";
import Widget from "./Widget";
import { gsap } from "@/lib/gsapConfig";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface QuickLink {
  label: string;
  url: string;
}

const DEFAULT_LINKS: QuickLink[] = [
  { label: "GMAIL", url: "https://mail.google.com" },
  { label: "GITHUB", url: "https://github.com" },
  { label: "NOTION", url: "https://notion.so" },
  { label: "YOUTUBE", url: "https://youtube.com" },
];

export default function QuickLinksWidget({ delayIndex }: { delayIndex: number }) {
  const [links, setLinks] = useState<QuickLink[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("hackerhome_links");
      if (stored) {
        setLinks(JSON.parse(stored));
      } else {
        setLinks(DEFAULT_LINKS);
      }
    } catch {
      setLinks(DEFAULT_LINKS);
    }
  }, []);

  const saveLinks = (newLinks: QuickLink[]) => {
    setLinks(newLinks);
    localStorage.setItem("hackerhome_links", JSON.stringify(newLinks));
  };

  const handleDelete = (index: number) => {
    const newLinks = [...links];
    newLinks.splice(index, 1);
    saveLinks(newLinks);
  };

  const handleLinkMouseDown = (e: React.MouseEvent<HTMLAnchorElement>) => {
    gsap.to(e.currentTarget, { scale: 0.96, backgroundColor: "rgba(77,255,77,0.08)", duration: 0.08 });
  };
  const handleLinkMouseUp = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = e.currentTarget;
    gsap.to(el, { 
      scale: 1.02, 
      duration: 0.08, 
      onComplete: () => gsap.to(el, { scale: 1, backgroundColor: "transparent", duration: 0.1 }) 
    });
  };

  // Matrix character glitch
  const handleLinkMouseEnter = (e: React.MouseEvent<HTMLAnchorElement>, originalLabel: string) => {
    const chars = "アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレゲゼデベペオォコソトノホモヨョロゴゾドボポヴッンABCDEF";
    const el = e.currentTarget.querySelector("span.label-text");
    if (!el) return;

    gsap.to(e.currentTarget, { borderColor: "var(--color-green-main)", duration: 0.2 });

    const randIndex = Math.floor(Math.random() * originalLabel.length);
    const randChar = chars[Math.floor(Math.random() * chars.length)];
    const arr = originalLabel.split("");
    arr[randIndex] = randChar;
    el.textContent = arr.join("");

    setTimeout(() => {
      el.textContent = originalLabel;
    }, 200);
  };
  
  const handleLinkMouseLeave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    gsap.to(e.currentTarget, { borderColor: "var(--color-border)", duration: 0.2, scale: 1 });
  };

  const toggleAdd = () => {
    if (!isAdding) {
      setIsAdding(true);
      setTimeout(() => {
        if (formRef.current) {
          gsap.fromTo(formRef.current, 
            { height: 0, clipPath: "inset(0 0 100% 0)" },
            { height: "auto", clipPath: "inset(0 0 0% 0)", duration: 0.25, ease: "power2.out" }
          );
        }
      }, 0);
    } else {
      if (formRef.current) {
        gsap.to(formRef.current, {
          height: 0, clipPath: "inset(0 0 100% 0)", duration: 0.2,
          onComplete: () => setIsAdding(false)
        });
      }
    }
  };

  const handleAdd = () => {
    if (newLabel.trim() && newUrl.trim()) {
      let url = newUrl.trim();
      if (!/^https?:\/\//i.test(url)) url = "https://" + url;
      saveLinks([...links, { label: newLabel.trim().toUpperCase(), url }]);
      setNewLabel("");
      setNewUrl("");
      toggleAdd();
    }
  };

  return (
    <Widget label="// QUICK ACCESS PORTALS" delayIndex={delayIndex}>
      <div className="flex flex-wrap gap-2 mb-2">
        {links.map((link, i) => (
          <div key={i} className="inline-flex items-stretch border border-border">
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              onMouseDown={handleLinkMouseDown}
              onMouseUp={handleLinkMouseUp}
              onMouseLeave={handleLinkMouseLeave}
              // onMouseEnter={(e) => handleLinkMouseEnter(e, link.label)}
              className="px-3 py-1 text-sm text-green-main hover:text-green-bright transition-colors select-none font-bold flex items-center"
            >
              [ + <span className="label-text">{link.label}</span> ]
            </a>
            <button
              onClick={() => handleDelete(i)}
              className="px-2 py-1 text-sm text-green-dim hover:text-red transition-colors border-l border-border flex items-center justify-center"
              title="Delete link"
            >
              ×
            </button>
          </div>
        ))}
        <button
          onClick={toggleAdd}
          className="inline-block border border-border border-dashed px-3 py-1 text-sm text-green-dim hover:text-green-mid hover:border-green-mid transition-colors uppercase"
        >
          [+ ADD LINK]
        </button>
      </div>

      {isAdding && (
        <div ref={formRef} className="mt-2 flex flex-col gap-2 border-t border-border pt-2 overflow-hidden">
          <div className="flex gap-2">
            <span className="text-green-dim mt-1">&gt;</span>
            <Input 
              value={newLabel}
              onChange={e => setNewLabel(e.target.value)}
              placeholder="ENTER LABEL..."
              autoFocus
              className="h-7 cursor-blink rounded-none border-border bg-transparent text-xs text-green-main placeholder:text-green-dim"
            />
          </div>
          <div className="flex gap-2">
            <span className="text-green-dim mt-1">&gt;</span>
            <Input 
              value={newUrl}
              onChange={e => setNewUrl(e.target.value)}
              placeholder="ENTER URL..."
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              className="h-7 cursor-blink rounded-none border-border bg-transparent text-xs text-green-main placeholder:text-green-dim"
            />
          </div>
          <div className="flex justify-end gap-2 mt-1">
            <Button size="sm" variant="outline" onClick={toggleAdd} className="h-6 text-xs border-border text-green-dim hover:text-green-mid rounded-none uppercase font-mono">Cancel</Button>
            <Button size="sm" onClick={handleAdd} className="h-6 text-xs bg-green-dim text-bg hover:bg-green-main rounded-none uppercase font-mono">Save</Button>
          </div>
        </div>
      )}
    </Widget>
  );
}
