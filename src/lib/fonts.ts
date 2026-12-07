import { Newsreader, Instrument_Sans } from "next/font/google";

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

// Dipakai di <html className={fontVariables}>
export const fontVariables = `${newsreader.variable} ${instrumentSans.variable}`;
