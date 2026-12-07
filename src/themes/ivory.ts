import type { ThemeDefinition } from "./types";

export const ivoryTheme: ThemeDefinition = {
  name: "ivory",
  label: "Ivory Print",
  mode: "both",
  radius: "0",
  motion: {
    duration: 0.35,
    ease: [0.22, 1, 0.36, 1],
    stagger: 0.04,
  },
  effects: {
    spotlight: false,
    grain: false,
    marquee: true,
    mesh: false,
    bento: false,
    lottie: false,
  },
};

