import type { ThemeDefinition } from "./types";

export const noirTheme: ThemeDefinition = {
  name: "noir",
  label: "Noir Atelier",
  mode: "dark",
  radius: "0.125rem",
  motion: {
    duration: 0.7,
    ease: [0.16, 1, 0.3, 1],
    stagger: 0.06,
  },
  effects: {
    spotlight: true,
    grain: true,
    marquee: false,
    mesh: false,
    bento: false,
    lottie: false,
  },
};

