"use client";

import { useEffect, useState } from "react";
import Widget from "./Widget";

export default function SystemWidget({ delayIndex }: { delayIndex: number }) {
  const [sys, setSys] = useState({
    browser: "--",
    os: "--",
    res: "--x--",
    lang: "--"
  });

  useEffect(() => {
    // Simple basic user agent parse for browser
    const ua = navigator.userAgent;
    let browser = "UNKNOWN_BROWSER";
    if (ua.includes("Firefox")) browser = "FIREFOX";
    else if (ua.includes("Chrome")) browser = "CHROME";
    else if (ua.includes("Safari")) browser = "SAFARI";
    else if (ua.includes("Edge")) browser = "EDGE";

    let os = typeof navigator.platform === "string" ? navigator.platform.toUpperCase() : "UNKNOWN_OS";
    if (ua.includes("Win")) os = "WINDOWS";
    if (ua.includes("Mac")) os = "MACOS";
    if (ua.includes("Linux")) os = "LINUX";

    setSys({
      browser,
      os,
      res: `${window.screen.width}×${window.screen.height}`,
      lang: navigator.language.toUpperCase()
    });
  }, []);

  return (
    <Widget label="// TERMINAL SPECS" delayIndex={delayIndex}>
      <div className="flex flex-col gap-1 text-sm text-green-mid">
        <div className="flex justify-between">
          <span className="text-green-dim uppercase">BROWSER:</span>
          <span>{sys.browser}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-green-dim uppercase">OS:</span>
          <span>{sys.os}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-green-dim uppercase">RESOLUTION:</span>
          <span>{sys.res}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-green-dim uppercase">LANGUAGE:</span>
          <span>{sys.lang}</span>
        </div>
      </div>
    </Widget>
  );
}
