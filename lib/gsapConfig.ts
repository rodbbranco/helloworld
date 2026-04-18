import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { CustomEase } from "gsap/CustomEase";
import { TextPlugin } from "gsap/TextPlugin";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, CustomEase, TextPlugin);
  CustomEase.create("terminal", "M0,0 C0,0 0.1,1 0.2,1 0.3,1 1,1 1,1");
}

export { gsap, CustomEase, TextPlugin };
