"use client";

import { useEffect, useState } from "react";
import BootSequence from "@/components/BootSequence";
import IdentityPrompt from "@/components/IdentityPrompt";
import MatrixRain from "@/components/MatrixRain";
import CRTOverlay from "@/components/CRTOverlay";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LoadingScreen from "@/components/LoadingScreen";

// Widgets
import ClockWidget from "@/components/widgets/ClockWidget";
import DateWidget from "@/components/widgets/DateWidget";
import WeatherWidget from "@/components/widgets/WeatherWidget";
import QuoteWidget from "@/components/widgets/QuoteWidget";
import BatteryWidget from "@/components/widgets/BatteryWidget";
import PingWidget from "@/components/widgets/PingWidget";
import SystemWidget from "@/components/widgets/SystemWidget";
import QuickLinksWidget from "@/components/widgets/QuickLinksWidget";
import { gsap } from "@/lib/gsapConfig";

export default function DashboardPage() {
  const [appReady, setAppReady] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [booted, setBooted] = useState(false);

  useEffect(() => {
    document.fonts.ready.then(() => setAppReady(true));
  }, []);

  useEffect(() => {
    if (booted) {
      // Intro Reveal Stagger using GSAP
      const tl = gsap.timeline();
      tl.fromTo("header", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.35, ease: "terminal" });
      tl.fromTo(".widget-panel", 
        { opacity: 0, y: 12 }, 
        { opacity: 1, y: 0, duration: 0.35, stagger: 0.07, ease: "terminal" }, 
        "-=0.2"
      );
      tl.fromTo("footer", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35, ease: "terminal" }, "-=0.2");
      tl.to("canvas", { opacity: 0.18, duration: 1.5 }, "-=0.2");
    }
  }, [booted]);

  return (
    <>
      <CRTOverlay />
      {showLoader && (
        <LoadingScreen
          isReady={appReady}
          onDismiss={() => setShowLoader(false)}
        />
      )}
      
      <main className="relative min-h-screen" style={{ visibility: showLoader ? 'hidden' : 'visible' }}>
        <MatrixRain />

        {!booted ? (
          <BootSequence onComplete={() => setBooted(true)} />
        ) : (
          <>
          <IdentityPrompt />
          
          <div className="relative z-10 max-w-7xl mx-auto p-4 md:p-8 flex flex-col min-h-screen">
            <Header />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
              {/* Row 1 */}
              <ClockWidget delayIndex={0} />
              <DateWidget delayIndex={1} />
              <WeatherWidget delayIndex={2} />

              {/* Row 2 */}
              <div className="md:col-span-3">
                <QuoteWidget delayIndex={3} />
              </div>

              {/* Row 3 */}
              <BatteryWidget delayIndex={4} />
              <PingWidget delayIndex={5} />
              <SystemWidget delayIndex={6} />

              {/* Row 4 */}
              <div className="md:col-span-3">
                <QuickLinksWidget delayIndex={7} />
              </div>
            </div>

            <Footer />
          </div>
        </>
      )}
      </main>
    </>
  );
}
