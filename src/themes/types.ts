export type ThemeName = "noir" | "ivory" | "glass";

export type PresetName = "landing" | "dashboard" | "portfolio" | "ecommerce";

export type ThemeDefinition = {
  name: ThemeName;
  label: string;
  mode: "dark" | "light" | "both";
  radius: string;
  motion: {
    duration: number;
    ease: [number, number, number, number];
    stagger: number;
  };
  effects: {
    spotlight: boolean;
    grain: boolean;
    marquee: boolean;
    mesh: boolean;
    bento: boolean;
    lottie: boolean;
  };
};

