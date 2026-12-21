import { ImageResponse } from "next/og";

export const alt = "Pigin — English to Naijá and Yorùbá";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

/**
 * Share card: deep Nigerian green, a white eagle, and the green-white-green
 * of the flag. Rendered by next/og at build time.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: "linear-gradient(118deg, #00522f 0%, #008751 82%)",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <svg
          width="330"
          height="210"
          viewBox="0 0 220 140"
          style={{ flexShrink: 0 }}
        >
          {/* left wing */}
          <path
            fill="#ffffff"
            d="M98,54 L16,12 Q20,26 28,32 Q22,44 34,50 Q30,62 44,66 Q44,78 60,78 Q64,90 80,84 Q88,92 94,82 Z"
          />
          {/* right wing */}
          <path
            fill="#ffffff"
            d="M122,54 L204,12 Q200,26 192,32 Q198,44 186,50 Q190,62 176,66 Q176,78 160,78 Q156,90 140,84 Q132,92 126,82 Z"
          />
          {/* body and tail */}
          <path
            fill="#ffffff"
            d="M96,46 Q110,40 124,46 L126,86 Q130,104 138,118 L124,116 Q120,128 110,130 Q100,128 96,116 L82,118 Q90,104 94,86 Z"
          />
          {/* head, turned to its right, with beak */}
          <circle cx="110" cy="32" r="12" fill="#ffffff" />
          <polygon points="99,26 82,33 99,40" fill="#ffffff" />
          <circle cx="105" cy="30" r="2.4" fill="#008751" />
        </svg>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginLeft: 56,
            flex: 1,
          }}
        >
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              style={{
                display: "flex",
                width: 30,
                height: 46,
                borderRadius: 4,
                overflow: "hidden",
                border: "2px solid rgba(255,255,255,0.85)",
                marginRight: 18,
              }}
            >
              <div style={{ flex: 1, background: "#008751" }} />
              <div style={{ flex: 1, background: "#ffffff" }} />
              <div style={{ flex: 1, background: "#008751" }} />
            </div>
            <div
              style={{
                fontSize: 25,
                fontWeight: 700,
                letterSpacing: 5,
                color: "#cdeeda",
                textTransform: "uppercase",
              }}
            >
              pigin.ca
            </div>
          </div>
          <div
            style={{
              fontSize: 132,
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: -3,
              lineHeight: 1.05,
              marginTop: 18,
            }}
          >
            Pigin
          </div>
          <div
            style={{
              fontSize: 44,
              fontWeight: 700,
              color: "#ffffff",
              marginTop: 10,
            }}
          >
            English → Naijá Pidgin &amp; Yorùbá
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#dff5e9",
              marginTop: 16,
              lineHeight: 1.35,
              maxWidth: 620,
            }}
          >
            Say it in English. Read it, then hear it, in Nigerian Pidgin and
            Yorùbá.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
