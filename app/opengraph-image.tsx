import {
  EAGLE_BODY,
  EAGLE_HEAD,
  EAGLE_MIRROR,
  EAGLE_WING,
} from "@/lib/eagle";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";

export const alt =
  "Pigin: say it in English, talk am for Naijá, sọ ọ́ ní Yorùbá";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const FLAG = "#008751";
const FIELD = "#00784a";
const WING = "#006640";
const INK = "#06281a";

/**
 * "Sọ ọ́ ní" as an outline, shaped from the font below (1000 units per em).
 * next/og does not place combining marks, so as text it draws "ọ ´ní".
 */
const SO_O_NI =
  "M65 -13V-276Q115 -260 186 -250Q257 -240 327 -240Q378 -240 400 -250Q421 -259 421 -275Q421 -295 390 -307Q360 -319 319 -327Q243 -343 186 -364Q129 -384 98 -422Q67 -459 67 -525Q67 -621 134 -666Q201 -710 327 -710Q365 -710 404 -706Q442 -702 474 -697Q506 -692 524 -687V-427Q451 -447 387 -452Q323 -457 282 -457Q242 -457 227 -450Q212 -443 212 -432Q212 -416 237 -408Q262 -399 317 -387Q396 -370 450 -347Q503 -324 530 -287Q558 -250 558 -189Q558 -92 479 -41Q400 10 262 10Q225 10 186 6Q147 2 115 -4Q83 -9 65 -13ZM838 8Q758 8 704 -18Q650 -44 623 -100Q596 -157 596 -250Q596 -343 624 -400Q651 -457 705 -482Q759 -508 838 -508Q918 -508 972 -482Q1025 -457 1052 -400Q1080 -343 1080 -250Q1080 -157 1053 -100Q1026 -44 972 -18Q918 8 838 8ZM838 -180Q906 -180 946 -186Q986 -193 1003 -208Q1020 -224 1020 -250Q1020 -276 1003 -292Q986 -307 946 -314Q906 -320 838 -320Q770 -320 730 -314Q690 -307 673 -292Q656 -276 656 -250Q656 -224 673 -208Q690 -193 730 -186Q770 -180 838 -180ZM838 189Q754 189 754 126Q754 94 774 78Q794 63 838 63Q880 63 901 78Q922 94 922 126Q922 157 902 173Q882 189 838 189ZM1632 8Q1552 8 1498 -18Q1444 -44 1417 -100Q1390 -157 1390 -250Q1390 -343 1418 -400Q1445 -457 1499 -482Q1553 -508 1632 -508Q1712 -508 1766 -482Q1819 -457 1846 -400Q1874 -343 1874 -250Q1874 -157 1847 -100Q1820 -44 1766 -18Q1712 8 1632 8ZM1632 -180Q1700 -180 1740 -186Q1780 -193 1797 -208Q1814 -224 1814 -250Q1814 -276 1797 -292Q1780 -307 1740 -314Q1700 -320 1632 -320Q1564 -320 1524 -314Q1484 -307 1467 -292Q1450 -276 1450 -250Q1450 -224 1467 -208Q1484 -193 1524 -186Q1564 -180 1632 -180ZM1632 189Q1548 189 1548 126Q1548 94 1568 78Q1588 63 1632 63Q1674 63 1695 78Q1716 94 1716 126Q1716 157 1696 173Q1676 189 1632 189ZM1592 -570 1661 -704H1781L1671 -570ZM2204 0Q2204 -11 2204 -39Q2205 -67 2206 -104Q2206 -141 2206 -178Q2206 -216 2206 -245Q2206 -274 2206 -313Q2206 -352 2206 -391Q2205 -430 2204 -460Q2204 -489 2204 -500H2276Q2275 -481 2274 -462Q2272 -444 2272 -431Q2272 -417 2274 -408Q2275 -400 2282 -400Q2287 -400 2294 -407Q2300 -414 2314 -433Q2326 -449 2346 -466Q2367 -484 2398 -496Q2430 -508 2473 -508Q2521 -508 2562 -492Q2604 -477 2630 -442Q2656 -406 2656 -347Q2656 -299 2656 -255Q2656 -211 2656 -173Q2657 -135 2658 -102Q2658 -70 2658 -44Q2659 -19 2660 0H2588Q2589 -14 2590 -32Q2590 -51 2590 -72Q2591 -92 2592 -112Q2592 -132 2592 -150Q2592 -167 2592 -179Q2592 -209 2588 -227Q2583 -245 2568 -253Q2552 -261 2520 -264Q2488 -266 2432 -266Q2377 -266 2344 -264Q2312 -261 2296 -253Q2281 -245 2276 -227Q2272 -209 2272 -179Q2272 -164 2272 -141Q2272 -118 2272 -92Q2273 -66 2274 -42Q2275 -17 2276 0ZM2721 0V-161Q2738 -160 2756 -159Q2773 -158 2795 -158Q2823 -158 2839 -161Q2855 -164 2861 -169Q2866 -173 2869 -180Q2872 -186 2873 -194Q2874 -201 2874 -209Q2875 -217 2875 -225Q2875 -233 2874 -242Q2874 -250 2873 -258Q2872 -266 2869 -273Q2866 -280 2861 -284Q2855 -289 2840 -292Q2826 -295 2804 -295Q2784 -295 2768 -294Q2752 -294 2733 -292V-500H2933Q2932 -446 2932 -415Q2931 -384 2930 -365Q2930 -346 2930 -328Q2930 -310 2930 -283Q2930 -253 2930 -233Q2931 -213 2932 -200Q2933 -188 2936 -180Q2939 -173 2944 -169Q2950 -164 2964 -161Q2977 -158 3005 -158Q3023 -158 3040 -159Q3058 -160 3074 -161V0ZM2808 -570 2877 -704H2997L2887 -570Z";

const ojuju = await readFile(join(process.cwd(), "assets/Ojuju-ExtraBold.ttf"));
const adire = `data:image/svg+xml;base64,${(
  await readFile(join(process.cwd(), "public/adire.svg"))
).toString("base64")}`;

/**
 * Share card: the home page in miniature. The flag, the eagle on the white
 * band, its wings behind the green ones. Rendered by next/og at build time.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          fontFamily: "Ojuju",
        }}
      >
        <GreenBand edge="left">
          <div>Talk am</div>
          <div>for Naijá.</div>
        </GreenBand>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: 400,
            height: 630,
            background: "#ffffff",
          }}
        >
          <svg width="260" height="260" viewBox="0 0 120 120" fill={FLAG}>
            <path d={EAGLE_WING} />
            <path d={EAGLE_WING} transform={EAGLE_MIRROR} />
            <path d={EAGLE_HEAD} fillRule="evenodd" />
            <path d={EAGLE_BODY} />
          </svg>
          <div style={{ fontSize: 116, lineHeight: 1.1, color: INK }}>
            Pigin
          </div>
          <div style={{ fontSize: 30, marginTop: 12, color: FIELD }}>
            pigin.ca
          </div>
        </div>
        <GreenBand edge="right">
          {/* One 76px line, plus room for the dots below, taken back after. */}
          <svg
            width="209"
            height="96"
            viewBox="0 -985 3072 1411"
            fill="#ffffff"
            style={{ marginBottom: -20 }}
          >
            <path d={SO_O_NI} />
          </svg>
          <div>Yorùbá.</div>
        </GreenBand>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Ojuju", data: ojuju, style: "normal", weight: 800 }],
    },
  );
}

function GreenBand({
  edge,
  children,
}: {
  edge: "left" | "right";
  children: ReactNode;
}) {
  const left = edge === "left";
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        width: 400,
        height: 630,
        paddingTop: 72,
        paddingLeft: left ? 84 : 44,
        background: FIELD,
        color: "#ffffff",
        fontSize: 68,
        lineHeight: 1.12,
        overflow: "hidden",
      }}
    >
      <svg
        width="260"
        height="480"
        viewBox="74.5 6 46 85"
        fill={WING}
        style={{
          position: "absolute",
          bottom: 0,
          ...(left ? { right: 0, transform: "scaleX(-1)" } : { left: 0 }),
        }}
      >
        <path d={EAGLE_WING} />
      </svg>
      {/* One column of the cloth: the image is six 45px tiles wide. */}
      <div
        style={{
          position: "absolute",
          top: 0,
          ...(left ? { left: 0 } : { right: 0 }),
          display: "flex",
          width: 45,
          height: 630,
          overflow: "hidden",
          opacity: 0.4,
          backgroundImage: `url(${adire})`,
          backgroundSize: "270px 270px",
        }}
      />
      {children}
    </div>
  );
}
