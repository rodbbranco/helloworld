import { useState, useEffect } from "react";

interface BatteryState {
  supported: boolean;
  level: number;
  charging: boolean;
}

export function useBattery() {
  const [battery, setBattery] = useState<BatteryState>({
    supported: true,
    level: 1,
    charging: false,
  });

  useEffect(() => {
    let mounted = true;
    if ("getBattery" in navigator) {
      // @ts-ignore
      navigator.getBattery().then((batt: any) => {
        if (!mounted) return;
        
        const updateBattery = () => {
          setBattery({
            supported: true,
            level: batt.level,
            charging: batt.charging,
          });
        };

        updateBattery();

        batt.addEventListener("levelchange", updateBattery);
        batt.addEventListener("chargingchange", updateBattery);

        return () => {
          batt.removeEventListener("levelchange", updateBattery);
          batt.removeEventListener("chargingchange", updateBattery);
        };
      }).catch(() => {
        if (mounted) setBattery((prev) => ({ ...prev, supported: false }));
      });
    } else {
      setBattery((prev) => ({ ...prev, supported: false }));
    }

    return () => {
      mounted = false;
    };
  }, []);

  return battery;
}
