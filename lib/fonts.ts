import { Ojuju, Radio_Canada } from "next/font/google";

/*
 * Both faces were picked because they stack a dot below and a tone mark on
 * the same letter (ẹ́, ọ̀, ṣ). Many popular sans faces do not, so check a line
 * of Yorùbá before swapping either one. Google serves the combining tone
 * marks, ẹ and ọ in the "vietnamese" subset. Ojuju is by a Nigerian foundry.
 */
const display = Ojuju({
  subsets: ["latin", "vietnamese"],
  variable: "--font-ojuju",
  display: "swap",
});

const sans = Radio_Canada({
  subsets: ["latin", "vietnamese"],
  variable: "--font-radio-canada",
  display: "swap",
});

/** For <html>. app/globals.css puts the two faces to use. */
export const FONTS = `${display.variable} ${sans.variable}`;
