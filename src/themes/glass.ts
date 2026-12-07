import type { ThemeDefinition } from "./types";

export const glassTheme: ThemeDefinition = {
  name: "glass",
  label: "Precision Glass",
  mode: "dark",
  radius: "0.875rem",
  motion: {
    duration: 0.2,
    ease: [0.2, 0, 0, 1],
    stagger: 0.03,
  },
  effects: {
    spotlight: false,
    grain: false,
    marquee: false,
    mesh: true,
    bento: true,
    lottie: true,
  },
};

