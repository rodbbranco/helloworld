import { useEffect, useRef } from "react";
import gsap from "gsap";

export function useValueFlash(value: any, ref: React.RefObject<HTMLElement | null>) {
  const prevValue = useRef(value);

  useEffect(() => {
    if (value !== prevValue.current && ref.current) {
      gsap.fromTo(
        ref.current,
        { opacity: 0.2, color: "var(--color-green-bright)", scale: 1.05 },
        { opacity: 1, color: "var(--color-green-main)", scale: 1, duration: 0.1, ease: "power2.out", force3D: true }
      );
      prevValue.current = value;
    }
  }, [value, ref]);
}
