import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ============================================================================
// TYPOGRAPHY DESIGN LANGUAGE (Derived from typography-reference.png)
// Asymmetrical 3-Part Lockup: Small Bold Prefix + Massive Ultra-Bold Hero + Suffix
// ============================================================================
const SANS_FONT =
  "'Inter', 'Helvetica Neue', 'Segoe UI', -apple-system, Roboto, sans-serif";

interface TypographyLockupProps {
  prefix: string;
  hero: string;
  suffix: string;
  startFrame: number;
  heroSize?: number;
  prefixSize?: number;
  suffixSize?: number;
  align?: "left" | "center" | "right";
  xPos?: number | string;
  yPos?: number | string;
  heroColor?: string;
  accentColor?: string;
}

const EditorialLockup: React.FC<TypographyLockupProps> = ({
  prefix,
  hero,
  suffix,
  startFrame,
  heroSize = 120,
  prefixSize = 34,
  suffixSize = 34,
  align = "left",
  xPos = 100,
  yPos = "50%",
  heroColor = "#FFFFFF",
  accentColor = "#00E096",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame) return null;

  const rel = frame - startFrame;

  // Spring animation for punchy, physical entrance
  const pop = spring({
    frame: rel,
    fps,
    config: { damping: 14, stiffness: 220, mass: 0.6 },
  });

  const blurPx = interpolate(rel, [0, 5], [12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const translateY = interpolate(pop, [0, 1], [30, 0]);
  const opacity = interpolate(rel, [0, 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: align === "center" ? 0 : xPos,
        right: align === "center" ? 0 : undefined,
        top: yPos,
        transform: `translateY(calc(-50% + ${translateY.toFixed(1)}px))`,
        display: "flex",
        flexDirection: "column",
        alignItems:
          align === "center"
            ? "center"
            : align === "right"
            ? "flex-end"
            : "flex-start",
        textAlign: align,
        zIndex: 30,
        pointerEvents: "none",
        opacity,
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
      }}
    >
      {/* Localized contrast shadow behind text for guaranteed readability over any photographic backdrop */}
      <div
        style={{
          position: "absolute",
          inset: "-40px -60px",
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.3) 60%, rgba(0,0,0,0) 80%)",
          zIndex: -1,
          borderRadius: 20,
        }}
      />

      {/* Prefix Phrase */}
      <div
        style={{
          fontFamily: SANS_FONT,
          fontWeight: 800,
          fontSize: prefixSize,
          letterSpacing: "-0.01em",
          color: "rgba(255, 255, 255, 0.92)",
          marginBottom: 4,
          paddingLeft: align === "left" ? 4 : 0,
          textShadow: "0 2px 14px rgba(0, 0, 0, 0.95)",
        }}
      >
        {prefix}
      </div>

      {/* Hero Display Word */}
      <div
        style={{
          fontFamily: SANS_FONT,
          fontWeight: 900,
          fontSize: heroSize,
          lineHeight: 0.88,
          letterSpacing: "-0.045em",
          color: heroColor,
          textShadow:
            "0 8px 32px rgba(0, 0, 0, 0.9), 0 2px 10px rgba(0, 0, 0, 0.95)",
          display: "flex",
          alignItems: "baseline",
        }}
      >
        {hero}
        {accentColor && (
          <span
            style={{
              color: accentColor,
              marginLeft: 2,
              fontSize: "0.8em",
            }}
          >
            .
          </span>
        )}
      </div>

      {/* Suffix Phrase */}
      <div
        style={{
          fontFamily: SANS_FONT,
          fontWeight: 700,
          fontSize: suffixSize,
          letterSpacing: "-0.01em",
          color: "rgba(255, 255, 255, 0.9)",
          marginTop: 6,
          alignSelf:
            align === "left"
              ? "flex-start"
              : align === "right"
              ? "flex-end"
              : "center",
          textShadow: "0 2px 14px rgba(0, 0, 0, 0.95)",
        }}
      >
        {suffix}
      </div>
    </div>
  );
};

// ============================================================================
// MAIN COMPOSITION: PHASE 01 OPENING (00:00.00 - 00:13.50, Frames 0 - 405)
// 1920x1080 16:9 Landscape @ 30 FPS
// ============================================================================
export const Phase01Opening: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {/* Primary Voice Recording — Constrained strictly to the opening 405 frames */}
      <Audio
        src={staticFile("assets/input/main_audio_you_have_to_use.wav")}
        startFrom={0}
      />

      {/* =================================================================== */}
      {/* SCENE 01: THE AGITATION HOOK (Frames 0 - 100, 00:00.00 - 00:03.32)  */}
      {/* Sub-beat 1A: Saharanpur Ghantaghar (Frames 0 - 37)                   */}
      {/* Sub-beat 1B: Hospital OPD Queue (Frames 37 - 100)                    */}
      {/* =================================================================== */}
      {frame < 100 && (
        <AbsoluteFill>
          {/* Sub-beat 1A: Saharanpur Local Anchor (Frames 0 - 37) */}
          {frame < 37 && (
            <AbsoluteFill>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: `scale(${interpolate(
                    frame,
                    [0, 37],
                    [1.08, 1.01]
                  ).toFixed(4)})`,
                  transformOrigin: "center center",
                }}
              >
                <Img
                  src={staticFile("assets/input/scene 01_image01.jpg")}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center center",
                  }}
                />
                {/* Cinematic Vignette */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.15) 40%, rgba(0,0,0,0.75) 100%)",
                  }}
                />
              </div>

              {/* Reference Typography Lockup for Sub-beat 1A */}
              <EditorialLockup
                prefix="haan ji!"
                hero="SAHARANPUR"
                suffix="walon."
                startFrame={0}
                heroSize={130}
                prefixSize={36}
                suffixSize={34}
                xPos={120}
                yPos="48%"
              />
            </AbsoluteFill>
          )}

          {/* Sub-beat 1B: Hospital OPD Long Queue (Frames 37 - 100) */}
          {frame >= 37 && (
            <AbsoluteFill
              style={{
                transform: `translateX(${interpolate(
                  frame,
                  [37, 42],
                  [40, 0],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.bezier(0.16, 1, 0.3, 1),
                  }
                ).toFixed(2)}%)`,
                filter:
                  frame < 42
                    ? `blur(${interpolate(frame, [37, 42], [14, 0]).toFixed(
                        1
                      )}px 0px)`
                    : undefined,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: `scale(${interpolate(
                    frame,
                    [37, 100],
                    [1.05, 1.0]
                  ).toFixed(4)})`,
                  transformOrigin: "center center",
                }}
              >
                <Img
                  src={staticFile("assets/input/scene01_Image 02.png")}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center center",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(90deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.4) 45%, rgba(0,0,0,0.2) 100%)",
                  }}
                />
              </div>

              {/* Reference Typography Lockup for Sub-beat 1B */}
              <EditorialLockup
                prefix="doctor ko dikhane ki"
                hero="LAMBI LINE"
                suffix="se ho pareshaan?"
                startFrame={40}
                heroSize={125}
                prefixSize={34}
                suffixSize={36}
                xPos={120}
                yPos="48%"
                accentColor="#FF4D4D"
              />
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* SCENE 02: THE RELIEF (Frames 100 - 179, 00:03.32 - 00:05.96)        */}
      {/* Transition: Horizontal directional whip cut into Scene 02           */}
      {/* =================================================================== */}
      {frame >= 100 && frame < 179 && (
        <AbsoluteFill
          style={{
            transform: `translateX(${interpolate(
              frame,
              [100, 105],
              [100, 0],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }
            ).toFixed(2)}%)`,
            filter:
              frame < 105
                ? `blur(${interpolate(frame, [100, 105], [16, 0]).toFixed(
                    1
                  )}px 0px)`
                : undefined,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `scale(${interpolate(
                frame,
                [100, 179],
                [1.06, 1.01]
              ).toFixed(4)})`,
              transformOrigin: "center center",
            }}
          >
            <Img
              src={staticFile("assets/input/scene_02.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
              }}
            />
            {/* Scrim for text readability on left side */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 50%, rgba(0,0,0,0.15) 100%)",
              }}
            />
          </div>

          {/* Reference Typography Lockup */}
          <EditorialLockup
            prefix="is pareshani ka"
            hero="SAMADHAAN"
            suffix="aa chuka hai!"
            startFrame={104}
            heroSize={130}
            prefixSize={36}
            suffixSize={36}
            xPos={120}
            yPos="48%"
            accentColor="#00E096"
          />
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* SCENE 03: COMFORT OF HOME / NO WAITING (Frames 179 - 236)            */}
      {/* 00:05.96 - 00:07.86 ("Ab lambi lineon mein nahi lagna padega...")    */}
      {/* =================================================================== */}
      {frame >= 179 && frame < 236 && (
        <AbsoluteFill
          style={{
            transform: `translateX(${interpolate(
              frame,
              [179, 184],
              [100, 0],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }
            ).toFixed(2)}%)`,
            filter:
              frame < 184
                ? `blur(${interpolate(frame, [179, 184], [16, 0]).toFixed(
                    1
                  )}px 0px)`
                : undefined,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `scale(${interpolate(
                frame,
                [179, 236],
                [1.06, 1.01]
              ).toFixed(4)})`,
              transformOrigin: "center center",
            }}
          >
            <Img
              src={staticFile("assets/input/scene_03.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0.15) 100%)",
              }}
            />
          </div>

          {/* Reference Typography Lockup */}
          <EditorialLockup
            prefix="ab line mein"
            hero="NO WAITING"
            suffix="lagna nahi padega."
            startFrame={183}
            heroSize={125}
            prefixSize={34}
            suffixSize={34}
            xPos={120}
            yPos="48%"
            accentColor="#00E096"
          />
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* SCENE 04: SCHARI HOSPITAL BRAND REVEAL (Frames 236 - 309)            */}
      {/* 00:07.86 - 00:10.28 ("Kyonki Saharanpur Charitable Hospital...")    */}
      {/* Vertical photo framed cleanly in 16:9 with ambient blurred backdrop */}
      {/* =================================================================== */}
      {frame >= 236 && frame < 309 && (
        <AbsoluteFill
          style={{
            transform: `translateX(${interpolate(
              frame,
              [236, 241],
              [100, 0],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }
            ).toFixed(2)}%)`,
            filter:
              frame < 241
                ? `blur(${interpolate(frame, [236, 241], [16, 0]).toFixed(
                    1
                  )}px 0px)`
                : undefined,
          }}
        >
          {/* Ambient blurred backdrop for 16:9 landscape filling */}
          <AbsoluteFill style={{ overflow: "hidden" }}>
            <Img
              src={staticFile("assets/input/scene_04.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "blur(28px) brightness(0.35)",
                transform: "scale(1.15)",
              }}
            />
          </AbsoluteFill>

          {/* Centered Sharp Hospital Building with Cinematic Vertical Architectural Glide */}
          <div
            style={{
              position: "absolute",
              right: 140,
              top: 50,
              bottom: 50,
              width: "48%",
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "0 28px 70px rgba(0, 0, 0, 0.65)",
              border: "1.5px solid rgba(255, 255, 255, 0.15)",
              zIndex: 10,
            }}
          >
            <Img
              src={staticFile("assets/input/scene_04.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${interpolate(
                  frame,
                  [236, 309],
                  [1.08, 1.01]
                ).toFixed(4)}) translateY(${interpolate(
                  frame,
                  [236, 309],
                  [20, -10]
                ).toFixed(1)}px)`,
              }}
            />
          </div>

          {/* Left Side: Brand Editorial Lockup */}
          <div style={{ position: "absolute", left: 120, top: "50%", zIndex: 30 }}>
            <EditorialLockup
              prefix="trusted healthcare in saharanpur"
              hero="SCHARI"
              suffix="charitable hospital."
              startFrame={240}
              heroSize={140}
              prefixSize={32}
              suffixSize={34}
              xPos={0}
              yPos="0%"
              accentColor="#00E096"
            />
          </div>
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* SCENE 05: THE HOOK CLIMAX & 3 EASY STEPS (Frames 309 - 405)          */}
      {/* 00:10.28 - 00:13.50 ("...online booking ki suvidha, sirf 3 aasan steps mein!") */}
      {/* =================================================================== */}
      {frame >= 309 && (
        <AbsoluteFill
          style={{
            transform: `translateX(${interpolate(
              frame,
              [309, 314],
              [100, 0],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }
            ).toFixed(2)}%)`,
            filter:
              frame < 314
                ? `blur(${interpolate(frame, [309, 314], [16, 0]).toFixed(
                    1
                  )}px 0px)`
                : undefined,
          }}
        >
          {/* Background: Online Booking Portal */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `scale(${interpolate(
                frame,
                [309, 405],
                [1.06, 1.01]
              ).toFixed(4)})`,
              transformOrigin: "center center",
            }}
          >
            <Img
              src={staticFile("assets/input/scene_05.jpg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
              }}
            />
            {/* Dark gradient for contrast */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(90deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0.3) 100%)",
              }}
            />
          </div>

          {/* Left Side: Editorial Typography Lockup */}
          <EditorialLockup
            prefix="online booking in"
            hero="3 STEPS"
            suffix="sirf 3 aasan steps mein."
            startFrame={312}
            heroSize={135}
            prefixSize={34}
            suffixSize={34}
            xPos={120}
            yPos="42%"
            accentColor="#00E096"
          />

          {/* 3 Sequential Pill Badges (Pop in staggered below the hero text) */}
          <div
            style={{
              position: "absolute",
              left: 120,
              top: "66%",
              display: "flex",
              gap: 16,
              zIndex: 35,
            }}
          >
            {[
              { num: "01", label: "Doctor" },
              { num: "02", label: "Date & Slot" },
              { num: "03", label: "Book" },
            ].map((step, idx) => {
              const badgeDelay = 325 + idx * 8;
              const badgePop = spring({
                frame: Math.max(0, frame - badgeDelay),
                fps,
                config: { damping: 14, stiffness: 220, mass: 0.6 },
              });
              const opacity = interpolate(
                frame,
                [badgeDelay, badgeDelay + 4],
                [0, 1],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
              );

              return (
                <div
                  key={idx}
                  style={{
                    opacity,
                    transform: `scale(${interpolate(
                      badgePop,
                      [0, 1],
                      [0.85, 1.0]
                    ).toFixed(3)})`,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 20px",
                    borderRadius: 999,
                    backgroundColor: "rgba(255, 255, 255, 0.12)",
                    backdropFilter: "blur(12px)",
                    border: "1.5px solid rgba(255, 255, 255, 0.25)",
                    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.4)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: SANS_FONT,
                      fontWeight: 800,
                      fontSize: 20,
                      color: "#00E096",
                    }}
                  >
                    {step.num}
                  </span>
                  <span
                    style={{
                      fontFamily: SANS_FONT,
                      fontWeight: 700,
                      fontSize: 20,
                      color: "#FFFFFF",
                      letterSpacing: "-0.01em",
                    }}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
