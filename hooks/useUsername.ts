import { useState, useEffect } from "react";

const STORAGE_KEY = "hackerhome_username";
export const ANONYMOUS = "OPERATIVE";

export function useUsername() {
  const [username, setUsername] = useState<string | null>(null);
  const [isFirstVisit, setIsFirstVisit] = useState(false);

  const loadName = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setUsername(stored);
        setIsFirstVisit(false);
      } else {
        setIsFirstVisit(true);
      }
    } catch {
      setUsername(ANONYMOUS);
    }
  };

  useEffect(() => {
    loadName();
    const handleStorageChange = () => loadName();
    window.addEventListener("hackerhome_username_change", handleStorageChange);
    return () => window.removeEventListener("hackerhome_username_change", handleStorageChange);
  }, []);

  const saveName = (name: string) => {
    const value = name.trim() || ANONYMOUS;
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {}
    setUsername(value);
    setIsFirstVisit(false);
    window.dispatchEvent(new Event("hackerhome_username_change"));
  };

  const skipName = () => saveName(ANONYMOUS);

  return { username, isFirstVisit, saveName, skipName };
}
