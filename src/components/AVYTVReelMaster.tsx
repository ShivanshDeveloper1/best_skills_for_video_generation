import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Video,
} from "remotion";
import { AVY_CAPTIONS, CaptionPhrase, CaptionWord } from "../data/avytv-captions";

// Fonts & Colors
const SANS_FONT = "'Inter', 'Helvetica Neue', 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, sans-serif";
const SERIF_FONT = "'Georgia', 'Playfair Display', 'Times New Roman', serif";
const HERO_YELLOW = "#FFD43B";
const EMERALD_GREEN = "#22C55E";
const DANGER_RED = "#FF4343";

export const AVYTVReelMaster: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // --------------------------------------------------------------------------
  // DYNAMIC CAMERA PUNCH-INS
  // --------------------------------------------------------------------------
  // Punches on key moments: 2.76s (frame 83), 6.4s (frame 192), 13.84s (frame 415), 21.75s (frame 652)
  let punchScale = 1.04;
  if (frame >= 83 && frame < 150) {
    punchScale = 1.14; // "SAME"
  } else if (frame >= 192 && frame < 246) {
    punchScale = 1.15; // "DITTO"
  } else if (frame >= 415 && frame < 465) {
    punchScale = 1.12; // "The Same"
  } else if (frame >= 652 && frame < 720) {
    punchScale = 1.16; // "TAKE THIS"
  } else if (frame >= 800) {
    punchScale = 1.08; // Closing
  }

  // --------------------------------------------------------------------------
  // ACTIVE CAPTION PHRASE (For after 10s and general subtitle display)
  // --------------------------------------------------------------------------
  const activePhrase: CaptionPhrase | undefined = AVY_CAPTIONS.find(
    (p) => currentTime >= p.start && currentTime <= p.end
  );

  // Group words into lines
  const lines: CaptionWord[][] = [];
  if (activePhrase) {
    let currentLine: CaptionWord[] = [];
    for (const w of activePhrase.words) {
      currentLine.push(w);
      if (w.lineBreakAfter) {
        lines.push(currentLine);
        currentLine = [];
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }
  }

  // Caption exit animation
  const phraseExitStart = activePhrase ? activePhrase.end - 0.18 : 0;
  const captionOpacity = activePhrase
    ? interpolate(currentTime, [phraseExitStart, activePhrase.end], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // --------------------------------------------------------------------------
  // FIRST 10 SECONDS: HIGH EFFORT HOOK & MOTION GRAPHICS
  // --------------------------------------------------------------------------

  // 1. Scene 01 Badge & Editorial Header (0.0s - 2.2s / frames 0 - 66)
  const badgeSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.8 },
  });

  const dividerProgress = interpolate(frame, [15, 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Ghost-blur 70,000 number reveal (frame 17 = ~0.56s)
  const num70kProgress = interpolate(frame, [17, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const num70kScale = interpolate(num70kProgress, [0, 1], [0.85, 1.0]);
  const num70kBlur = interpolate(num70kProgress, [0, 1], [10, 0]);

  // 2. Scene 02 Dramatic Pause & Axis line (2.2s - 6.2s / frames 66 - 186)
  const axisProgress = interpolate(frame, [90, 125], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // 3. Scene 04 Price Comparison Card (6.2s - 8.2s / frames 186 - 246)
  const cardSpring = spring({
    frame: Math.max(0, frame - 188),
    fps,
    config: { damping: 13, stiffness: 160, mass: 0.7 },
  });
  const strikeProgress = interpolate(frame, [204, 218], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 4. Scene 05 Analysis Badge (8.25s - 10.5s / frames 247 - 315)
  const auditSpring = spring({
    frame: Math.max(0, frame - 249),
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.8 },
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C0D0E", overflow: "hidden" }}>
      {/* ====================================================================
          1. VIDEO BASE LAYER WITH CINEMATIC GRADE
      ==================================================================== */}
      <AbsoluteFill
        style={{
          transform: `scale(${punchScale})`,
          transition: "transform 0.16s cubic-bezier(0.16, 1, 0.3, 1)",
          transformOrigin: "50% 36%", // Keep eyes/face perfectly centered
        }}
      >
        <Video
          src={staticFile("assets/input-2/useThise.mp4")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.08) saturate(0.95) brightness(0.98)",
          }}
        />
      </AbsoluteFill>

      {/* ====================================================================
          2. CINEMATIC OVERLAY (Warm Shadows, Vignette & Edge Glow)
      ==================================================================== */}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "radial-gradient(circle at 50% 40%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.52) 100%)",
          mixBlendMode: "multiply",
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.85) 100%)",
        }}
      />

      {/* ====================================================================
          3. FIRST 10 SECONDS: HIGH-EFFORT HOOK & MOTION GRAPHICS
      ==================================================================== */}

      {/* --- PHASE A (0.0s - 2.2s / frames 0 - 66): LOGO BADGE + 70K REVEAL --- */}
      {frame < 66 && (
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 30 }}>
          {/* Top Brand Pill Header */}
          <div
            style={{
              position: "absolute",
              top: 130,
              left: 64,
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "10px 22px 10px 14px",
              backgroundColor: "rgba(18, 20, 24, 0.88)",
              backdropFilter: "blur(14px)",
              borderRadius: 999,
              border: "1px solid rgba(255, 255, 255, 0.15)",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.5)",
              opacity: badgeSpring,
              transform: `translateY(${interpolate(badgeSpring, [0, 1], [-20, 0])}px)`,
            }}
          >
            <Img
              src={staticFile("assets/input-2/scene-01-avytv-course-badge.jpg")}
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                objectFit: "cover",
                border: `2px solid ${HERO_YELLOW}`,
              }}
            />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontFamily: SANS_FONT,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  color: HERO_YELLOW,
                  textTransform: "uppercase",
                }}
              >
                Official Audit
              </span>
              <span
                style={{
                  fontFamily: SANS_FONT,
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  letterSpacing: "0.02em",
                }}
              >
                AVY TV COURSE
              </span>
            </div>
          </div>

          {/* Large Editorial Headline Overlay at Top */}
          <div
            style={{
              position: "absolute",
              top: 240,
              left: 64,
              right: 64,
              display: "flex",
              flexDirection: "column",
              zIndex: 35,
            }}
          >
            <span
              style={{
                fontFamily: SANS_FONT,
                fontSize: 32,
                fontWeight: 700,
                color: "rgba(255, 255, 255, 0.85)",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                textShadow: "0 2px 10px rgba(0,0,0,0.8)",
              }}
            >
              The Famous
            </span>

            {/* Glowing Big 70,000 Ghost-Blur Reveal */}
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 20,
                marginTop: 4,
                opacity: num70kProgress,
                transform: `scale(${num70kScale})`,
                filter: `blur(${num70kBlur}px)`,
                transformOrigin: "left center",
              }}
            >
              <span
                style={{
                  fontFamily: SERIF_FONT,
                  fontSize: 110,
                  fontWeight: 800,
                  color: HERO_YELLOW,
                  lineHeight: 0.95,
                  letterSpacing: "-0.02em",
                  textShadow: `0 0 35px rgba(255, 212, 59, 0.55), 0 4px 18px rgba(0,0,0,0.9)`,
                }}
              >
                ₹70,000
              </span>
              <span
                style={{
                  fontFamily: SANS_FONT,
                  fontSize: 34,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                EDITING
              </span>
            </div>

            {/* Thin Animated Divider Rule */}
            <div
              style={{
                width: `${dividerProgress * 380}px`,
                height: 3,
                backgroundColor: HERO_YELLOW,
                marginTop: 14,
                boxShadow: `0 0 12px ${HERO_YELLOW}`,
                borderRadius: 2,
              }}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* --- PHASE B (2.2s - 5.5s / frames 66 - 165): DRAMATIC PAUSE & TIMELINE AXIS --- */}
      {frame >= 66 && frame < 186 && (
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 30 }}>
          {/* Top Label */}
          <div
            style={{
              position: "absolute",
              top: 140,
              left: 64,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: HERO_YELLOW,
                boxShadow: `0 0 10px ${HERO_YELLOW}`,
              }}
            />
            <span
              style={{
                fontFamily: SANS_FONT,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: "rgba(255, 255, 255, 0.9)",
                textTransform: "uppercase",
              }}
            >
              Curriculum Comparison
            </span>
          </div>

          {/* Animated SVG Timeline Axis (/cinematic-motion skill) */}
          <div
            style={{
              position: "absolute",
              top: 190,
              left: 64,
              right: 64,
              height: 48,
              display: "flex",
              alignItems: "center",
            }}
          >
            {/* Horizontal Line */}
            <div
              style={{
                position: "absolute",
                left: 0,
                width: `${axisProgress * 100}%`,
                height: 2,
                backgroundColor: "rgba(255, 255, 255, 0.4)",
              }}
            />
            {/* Milestone Tick 1 */}
            {axisProgress > 0.25 && (
              <div
                style={{
                  position: "absolute",
                  left: "0%",
                  transform: "translateX(0)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  gap: 6,
                }}
              >
                <div style={{ width: 3, height: 16, backgroundColor: HERO_YELLOW }} />
                <span
                  style={{
                    fontFamily: SANS_FONT,
                    fontSize: 16,
                    fontWeight: 700,
                    color: HERO_YELLOW,
                  }}
                >
                  SAME MODULES
                </span>
              </div>
            )}
            {/* Milestone Tick 2 */}
            {axisProgress > 0.65 && (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  transform: "translateX(-50%)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <div style={{ width: 3, height: 16, backgroundColor: HERO_YELLOW }} />
                <span
                  style={{
                    fontFamily: SANS_FONT,
                    fontSize: 16,
                    fontWeight: 700,
                    color: HERO_YELLOW,
                  }}
                >
                  SAME CONTENT
                </span>
              </div>
            )}
          </div>

          {/* Floating Sticker: "= EVERYTHING" (at frames 150-186) */}
          {frame >= 148 && (
            <div
              style={{
                position: "absolute",
                top: 260,
                right: 70,
                backgroundColor: HERO_YELLOW,
                color: "#111315",
                padding: "8px 20px",
                borderRadius: 8,
                transform: "rotate(-3deg)",
                boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span style={{ fontFamily: SANS_FONT, fontSize: 24, fontWeight: 900 }}>
                = 100% DITTO
              </span>
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* --- PHASE C (6.2s - 8.2s / frames 186 - 246): SPLIT PRICE COMPARISON CARD --- */}
      {frame >= 186 && frame < 246 && (
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 35 }}>
          <div
            style={{
              position: "absolute",
              top: 160,
              left: 54,
              right: 54,
              borderRadius: 24,
              overflow: "hidden",
              border: "1px solid rgba(255, 255, 255, 0.22)",
              boxShadow: "0 28px 70px rgba(0, 0, 0, 0.75)",
              opacity: cardSpring,
              transform: `scale(${interpolate(cardSpring, [0, 1], [0.92, 1.0])}) translateY(${interpolate(
                cardSpring,
                [0, 1],
                [30, 0]
              )}px)`,
            }}
          >
            {/* Background Texture from input-2 */}
            <Img
              src={staticFile("assets/input-2/scene-04-price-comparison-texture.jpg")}
              style={{
                position: "absolute",
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "brightness(0.32) contrast(1.2)",
              }}
            />

            {/* Card Content Overlay */}
            <div
              style={{
                position: "relative",
                zIndex: 2,
                padding: "36px 36px 40px 36px",
                display: "flex",
                flexDirection: "column",
                gap: 22,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.15)",
                  paddingBottom: 16,
                }}
              >
                <span
                  style={{
                    fontFamily: SANS_FONT,
                    fontSize: 20,
                    fontWeight: 700,
                    color: "rgba(255, 255, 255, 0.7)",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  Direct Comparison
                </span>
                <span
                  style={{
                    fontFamily: SANS_FONT,
                    fontSize: 18,
                    fontWeight: 800,
                    color: HERO_YELLOW,
                    backgroundColor: "rgba(255, 212, 59, 0.15)",
                    padding: "4px 12px",
                    borderRadius: 6,
                  }}
                >
                  DITTO CONTENT
                </span>
              </div>

              {/* Two Column Price Comparison */}
              <div style={{ display: "flex", justifyContent: "space-between", gap: 24 }}>
                {/* 70,000 AVY Column */}
                <div
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(0, 0, 0, 0.45)",
                    padding: "20px 24px",
                    borderRadius: 16,
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    position: "relative",
                  }}
                >
                  <span
                    style={{
                      fontFamily: SANS_FONT,
                      fontSize: 18,
                      fontWeight: 600,
                      color: "#A2AEC0",
                    }}
                  >
                    Recorded Edition
                  </span>
                  <div style={{ position: "relative", display: "inline-block", marginTop: 8 }}>
                    <span
                      style={{
                        fontFamily: SERIF_FONT,
                        fontSize: 54,
                        fontWeight: 700,
                        color: "#FFFFFF",
                        letterSpacing: "-0.02em",
                      }}
                    >
                      ₹70,000
                    </span>
                    {/* Animated Red Strikethrough */}
                    <div
                      style={{
                        position: "absolute",
                        top: "50%",
                        left: -6,
                        width: `${strikeProgress * 105}%`,
                        height: 5,
                        backgroundColor: DANGER_RED,
                        boxShadow: `0 0 10px ${DANGER_RED}`,
                        transform: "translateY(-50%) rotate(-7deg)",
                        borderRadius: 3,
                      }}
                    />
                  </div>
                </div>

                {/* 999 AVY Column */}
                <div
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(255, 212, 59, 0.1)",
                    padding: "20px 24px",
                    borderRadius: 16,
                    border: `1.5px solid ${HERO_YELLOW}`,
                    boxShadow: `0 0 24px rgba(255, 212, 59, 0.2)`,
                  }}
                >
                  <span
                    style={{
                      fontFamily: SANS_FONT,
                      fontSize: 18,
                      fontWeight: 700,
                      color: HERO_YELLOW,
                    }}
                  >
                    Live Class Option
                  </span>
                  <div style={{ marginTop: 8 }}>
                    <span
                      style={{
                        fontFamily: SERIF_FONT,
                        fontSize: 54,
                        fontWeight: 800,
                        color: HERO_YELLOW,
                        letterSpacing: "-0.02em",
                        textShadow: `0 0 18px rgba(255, 212, 59, 0.4)`,
                      }}
                    >
                      ₹999
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Tagline */}
              <div
                style={{
                  textAlign: "center",
                  fontFamily: SANS_FONT,
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#FFFFFF",
                  letterSpacing: "0.03em",
                }}
              >
                "The price is different — the course is the same!"
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* --- PHASE D (8.25s - 10.5s / frames 247 - 315): VERIFIED AUDIT BADGE --- */}
      {frame >= 246 && frame < 318 && (
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 30 }}>
          <div
            style={{
              position: "absolute",
              top: 150,
              left: 64,
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "14px 26px",
              backgroundColor: "rgba(16, 18, 22, 0.9)",
              borderRadius: 18,
              border: "1px solid rgba(255, 255, 255, 0.18)",
              boxShadow: "0 18px 40px rgba(0, 0, 0, 0.6)",
              opacity: auditSpring,
              transform: `translateY(${interpolate(auditSpring, [0, 1], [-18, 0])}px)`,
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                backgroundColor: EMERALD_GREEN,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontWeight: 900,
                fontSize: 22,
                boxShadow: `0 0 14px ${EMERALD_GREEN}`,
              }}
            >
              ✓
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontFamily: SANS_FONT,
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#FFFFFF",
                  letterSpacing: "0.02em",
                }}
              >
                100% ANALYZED
              </span>
              <span
                style={{
                  fontFamily: SANS_FONT,
                  fontSize: 16,
                  fontWeight: 600,
                  color: "#A2AEC0",
                }}
              >
                Every single step verified
              </span>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* ====================================================================
          4. MOVING CAPTIONS SYSTEM (Active throughout the entire video)
      ==================================================================== */}
      {activePhrase && (
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 40 }}>
          {/* Ambient keyword glow localized at bottom */}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "74%",
              width: 820,
              height: 240,
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(ellipse at center, rgba(255, 212, 59, 0.16) 0%, rgba(0, 0, 0, 0) 70%)",
              opacity: captionOpacity,
              filter: "blur(24px)",
            }}
          />

          {/* Lower-Third Caption Lines */}
          <div
            style={{
              position: "absolute",
              left: 60,
              right: 60,
              top: "71.5%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              opacity: captionOpacity,
            }}
          >
            {lines.map((lineWords, lineIdx) => (
              <div
                key={lineIdx}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "baseline",
                  justifyContent: "center",
                  columnGap: 18,
                  rowGap: 4,
                }}
              >
                {lineWords.map((word, wordIdx) => {
                  const elapsed = currentTime - word.appearAt;
                  if (elapsed < -0.04) {
                    return null;
                  }

                  // Word reveal animation
                  const wordOpacity = interpolate(elapsed, [0, 0.14], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  const wordY = interpolate(elapsed, [0, 0.18], [12, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  const wordScale = interpolate(elapsed, [0, 0.18], [0.94, 1.0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });

                  // Font family & styling
                  const isSerifBold = word.style === "serif-bold";
                  const isSerifItalic = word.style === "serif-italic";
                  const isSansBold = word.style === "sans-bold";

                  let textColor = "#FFFFFF";
                  let textShadow = "0 3px 14px rgba(0, 0, 0, 0.95), 0 1px 4px rgba(0,0,0,0.85)";

                  if (word.color === "silver") {
                    textColor = "#B0BEC5";
                  } else if (word.color === "yellow") {
                    textColor = HERO_YELLOW;
                    textShadow = `0 0 24px rgba(255, 212, 59, 0.65), 0 3px 14px rgba(0, 0, 0, 0.95)`;
                  } else if (word.color === "green") {
                    textColor = EMERALD_GREEN;
                    textShadow = `0 0 24px rgba(34, 197, 94, 0.65), 0 3px 14px rgba(0, 0, 0, 0.95)`;
                  }

                  return (
                    <span
                      key={`${lineIdx}-${wordIdx}-${word.text}`}
                      style={{
                        display: "inline-block",
                        opacity: wordOpacity,
                        transform: `translateY(${wordY.toFixed(2)}px) scale(${wordScale.toFixed(3)})`,
                        fontFamily: isSerifBold || isSerifItalic ? SERIF_FONT : SANS_FONT,
                        fontStyle: isSerifItalic ? "italic" : "normal",
                        fontWeight: isSerifBold || isSansBold ? 800 : 600,
                        fontSize: isSerifBold || isSansBold ? 66 : 56,
                        letterSpacing: isSerifBold || isSerifItalic ? "-0.015em" : "-0.02em",
                        lineHeight: 1.15,
                        color: textColor,
                        textShadow,
                      }}
                    >
                      {word.text}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
