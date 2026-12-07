import {
  Cormorant_Garamond,
  Geist,
  Instrument_Sans,
  JetBrains_Mono,
  Newsreader,
  Space_Grotesk,
} from "next/font/google";

// Ivory Print: display Newsreader, body Instrument Sans
export const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  weight: ["400", "500"],
  style: ["normal", "italic"],
});

export const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  weight: ["400", "500", "600"],
});

// Precision Glass: display Space Grotesk, body Geist, mono JetBrains Mono
export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500"],
});

export const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  weight: ["400", "500", "600"],
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400"],
});

// Noir Atelier: display Cormorant Garamond, body Instrument Sans
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

// Semua font dimuat sekali. Theme menentukan mana yang dipakai. Dipakai di <html className={fontVariables}>
export const fontVariables = [
  newsreader.variable,
  instrumentSans.variable,
  spaceGrotesk.variable,
  geist.variable,
  jetbrainsMono.variable,
  cormorant.variable,
].join(" ");
