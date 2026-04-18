"use client";

import { useUsername } from "@/hooks/useUsername";
import { useEffect, useState } from "react";

export default function Footer() {
  const { skipName } = useUsername();
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setUptime((u) => u + 1), 1000);
    return () => clearInterval(interval);
  }, []);
  
  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h}H ${m}M ${s}S`;
  };

  const changeName = () => {
    localStorage.removeItem("hackerhome_username");
    window.location.reload();
  };

  return (
    <footer className="mt-8 pt-4 border-t border-border flex justify-between text-xs text-green-dim uppercase">
      <div>UPTIME: {formatUptime(uptime)}</div>
      <button 
        onClick={changeName} 
        className="hover:text-green-mid hover:underline transition-colors"
      >
        [CHANGE OPERATIVE NAME]
      </button>
    </footer>
  );
}
