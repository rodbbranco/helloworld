"use client";

import { useUsername } from "@/hooks/useUsername";
import { useEffect, useRef } from "react";
import { gsap, TextPlugin } from "@/lib/gsapConfig";

export default function Header() {
  const { username } = useUsername();
  const nameRef = useRef<HTMLSpanElement>(null);
  const prevUsername = useRef<string | null>(null);

  useEffect(() => {
    if (username && prevUsername.current === null && nameRef.current) {
      gsap.to(nameRef.current, { text: `${username}'s`, duration: username.length * 0.1 });
    }
    prevUsername.current = username;
  }, [username]);

  return (
    <header className="flex justify-between items-end border-b border-border pb-4 mb-4">
      <div>
        <h1 className="text-green-bright text-xl font-bold cursor-blink uppercase tracking-widest">
          HACKERHOME v1.0 <span className="text-green-mid font-normal ml-2 text-sm">[SYSTEM ONLINE]</span>
        </h1>
      </div>
      <div className="text-right text-sm">
        <span className="text-green-mid">Hello,</span>{" "}
        <span 
          className="text-green-bright drop-shadow-[0_0_10px_var(--color-green-main)]"
        >
          <span ref={nameRef}>{username ? `${username}'s` : ""}</span> world
        </span>
      </div>
    </header>
  );
}
