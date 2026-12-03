import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ============================================================================
// TYPOGRAPHY CONSTANTS (Matching reference_new_one.mp4 + /typography-sequence)
// ============================================================================
const SANS_FONT = "'Inter', 'Helvetica Neue', 'Segoe UI', -apple-system, Roboto, sans-serif";
const SERIF_FONT = "'Georgia', 'Playfair Display', 'Times New Roman', serif";

// ============================================================================
// REUSABLE 3x3 ARCHITECTURAL GRID OVERLAY (From reference_new_one.mp4 00:00-00:06)
// ============================================================================
const Grid3x3Overlay: React.FC<{ color?: string; opacity?: number }> = ({
  color = "rgba(0, 0, 0, 0.45)",
  opacity = 1,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none", zIndex: 18, opacity }}>
    {/* Vertical Grid Lines at 33.33% and 66.66% */}
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: "33.33%",
        width: 1.5,
        backgroundColor: color,
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: "66.66%",
        width: 1.5,
        backgroundColor: color,
      }}
    />
    {/* Horizontal Grid Lines at 33.33% and 66.66% */}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "33.33%",
        height: 1.5,
        backgroundColor: color,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: "66.66%",
        height: 1.5,
        backgroundColor: color,
      }}
    />
  </AbsoluteFill>
);

// ============================================================================
// REUSABLE ANIMATED SVG LEADER LINE (/typography-sequence skill)
// ============================================================================
const LeaderLine: React.FC<{
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  startFrame: number;
  endFrame?: number;
  color?: string;
}> = ({
  startX,
  startY,
  endX,
  endY,
  startFrame,
  endFrame = 9999,
  color = "rgba(255, 255, 255, 0.9)",
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > endFrame) return null;

  const progress = interpolate(frame, [startFrame, startFrame + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const length = Math.hypot(endX - startX, endY - startY);

  return (
    <svg
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 32,
      }}
    >
      <line
        x1={startX}
        y1={startY}
        x2={endX}
        y2={endY}
        stroke={color}
        strokeWidth={2}
        strokeDasharray={length}
        strokeDashoffset={length * (1 - progress)}
        style={{ filter: "drop-shadow(0 0 8px rgba(0, 0, 0, 0.8))" }}
      />
      {progress > 0.85 && (
        <circle
          cx={endX}
          cy={endY}
          r={5}
          fill={color}
          style={{ filter: "drop-shadow(0 0 10px rgba(255, 255, 255, 0.9))" }}
        />
      )}
    </svg>
  );
};

// ============================================================================
// CENTER-LOCKED KINETIC WORD / PHRASE OVERLAY (reference_new_one.mp4 style)
// ============================================================================
const CenterKineticPhrase: React.FC<{
  topLabel?: string;
  mainText: string;
  bottomLabel?: string;
  startFrame: number;
  endFrame: number;
  size?: number;
  useSerif?: boolean;
  accentColor?: string;
  yOffset?: number;
}> = ({
  topLabel,
  mainText,
  bottomLabel,
  startFrame,
  endFrame,
  size = 64,
  useSerif = false,
  accentColor = "#FFFFFF",
  yOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame || frame > endFrame) return null;

  const pop = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 14, stiffness: 240, mass: 0.6 },
  });

  const blurPx = interpolate(frame, [startFrame, startFrame + 4], [8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const scale = interpolate(pop, [0, 1], [0.88, 1.0]);

  return (
    <div
      style={{
        position: "absolute",
        top: `calc(50% + ${yOffset}px)`,
        left: 60,
        right: 60,
        transform: `translateY(-50%) scale(${scale.toFixed(3)})`,
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        zIndex: 35,
        pointerEvents: "none",
      }}
    >
      {/* Subtle radial dark backdrop behind center text so it pops over any photo */}
      <div
        style={{
          position: "absolute",
          inset: "-50px -80px",
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0.68) 0%, rgba(0,0,0,0.28) 55%, rgba(0,0,0,0) 80%)",
          zIndex: -1,
        }}
      />

      {topLabel && (
        <span
          style={{
            fontFamily: SANS_FONT,
            fontWeight: 600,
            fontSize: 26,
            letterSpacing: "0.06em",
            color: "rgba(255, 255, 255, 0.88)",
            marginBottom: 8,
            textShadow: "0 2px 12px rgba(0,0,0,0.95)",
          }}
        >
          {topLabel}
        </span>
      )}

      <span
        style={{
          fontFamily: useSerif ? SERIF_FONT : SANS_FONT,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.04,
          letterSpacing: useSerif ? "-0.015em" : "-0.03em",
          color: accentColor,
          textShadow:
            "0 0 24px rgba(255,255,255,0.4), 0 6px 24px rgba(0,0,0,0.95)",
        }}
      >
        {mainText}
      </span>

      {bottomLabel && (
        <span
          style={{
            fontFamily: SANS_FONT,
            fontWeight: 600,
            fontSize: 24,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#00E096",
            marginTop: 12,
            textShadow: "0 2px 12px rgba(0,0,0,0.95)",
          }}
        >
          {bottomLabel}
        </span>
      )}
    </div>
  );
};

// ============================================================================
// SCENE 1: THE HOOK & SAHARANPUR POLAROID REVEAL (0.0s - 11.5s, Frames 0 - 345)
// Mirrors reference_new_one.mp4 00:00 - 00:08:
// - 0.0s - 2.7s (Frames 0 - 81): 3x3 Grid over Dehradun Highway with cell-by-cell sharp unblur ("Booking" | "Dehradun" | "Ticket?")
// - 2.7s - 4.2s (Frames 81 - 126): Stark Black Flash Intercut ("WAIT" | "RUK" | "JAO.")
// - 4.2s - 9.8s (Frames 126 - 294): Saharanpur Railway Station zooms out from full-bleed into a crisp White-Bordered Polaroid Frame on a Radial Studio Canvas so 100% of the station is visible without cutoff!
// - 9.8s - 11.5s (Frames 294 - 345): Stark White Radial Flash Intercut ("Much Lower Cost.")
// ============================================================================
const Scene1HookAndLocal: React.FC = () => {
  const frame = useCurrentFrame(); // 0..345
  const { fps } = useVideoConfig();

  // --- PHASE 1A: 3x3 Grid + Cell Unblur on Dehradun Highway (Frames 0..81) ---
  const dehradunScale = interpolate(frame, [0, 81], [1.14, 1.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // --- PHASE 1C: Saharanpur Railway Station Polaroid Zoom-Out (Frames 126..294) ---
  // Starts zoomed in full-frame (126..152) then smoothly pulls back into an uncropped
  // 16:10 Polaroid card centered on the 9:16 studio canvas, slowly gliding up & down!
  const pullProgress = interpolate(frame, [138, 168], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const cardWidthPct = interpolate(pullProgress, [0, 1], [100, 88]);
  const cardHeightPct = interpolate(pullProgress, [0, 1], [100, 34]);
  const cardTopPct = interpolate(pullProgress, [0, 1], [0, 33]);
  const cardLeftPct = interpolate(pullProgress, [0, 1], [0, 6]);
  const cardBorderPx = interpolate(pullProgress, [0, 1], [0, 10]);
  const cardRadiusPx = interpolate(pullProgress, [0, 1], [0, 14]);

  // Inside the Polaroid frame, gentle zoom-out + vertical up/down pan so the entire railway station facade shines
  const stationInnerScale = interpolate(
    frame,
    [126, 168, 230, 294],
    [1.22, 1.02, 1.08, 1.02],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const stationInnerPanY = interpolate(
    frame,
    [126, 168, 210, 255, 294],
    [0, 0, -18, 16, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Column split wipe at Frames 240..294: Right third of the card previews SCHARI Hospital!
  const splitWipe = interpolate(frame, [242, 256], [100, 66.66], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {/* =================================================================== */}
      {/* 1A: DEHRADUN 3x3 GRID CELL UNBLUR (0.0s - 2.7s, Frames 0 - 81)      */}
      {/* =================================================================== */}
      {frame < 81 && (
        <AbsoluteFill>
          {/* Blurred Base Image */}
          <AbsoluteFill
            style={{
              transform: `scale(${dehradunScale.toFixed(4)})`,
              filter: "blur(14px) brightness(0.55)",
            }}
          >
            <Img
              src={staticFile("assets/input/dehradun_highway_cinematic.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </AbsoluteFill>

          {/* Sharp Cell 1 (Left Column, activates Frame 0) */}
          <AbsoluteFill
            style={{
              transform: `scale(${dehradunScale.toFixed(4)})`,
              clipPath:
                frame < 24
                  ? "inset(33.33% 66.66% 33.33% 0%)"
                  : frame < 48
                  ? "inset(33.33% 33.33% 33.33% 0%)"
                  : "inset(0% 0% 0% 0%)",
            }}
          >
            <Img
              src={staticFile("assets/input/dehradun_highway_cinematic.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.15) 50%, rgba(0,0,0,0.6) 100%)",
              }}
            />
          </AbsoluteFill>

          {/* 3x3 Architectural Grid Lines */}
          <Grid3x3Overlay color="rgba(255, 255, 255, 0.28)" />

          {/* 3-Column Words Popping In: "Planning" | "Dehradun" | "Surgery?" */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: 0,
              right: 0,
              transform: "translateY(-50%)",
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              alignItems: "center",
              textAlign: "center",
              zIndex: 30,
            }}
          >
            <span
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 700,
                fontSize: 40,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                textShadow: "0 4px 18px rgba(0,0,0,0.95)",
              }}
            >
              Planning
            </span>
            <span
              style={{
                fontFamily: SERIF_FONT,
                fontWeight: 700,
                fontSize: 48,
                color: "#FFFFFF",
                opacity: frame >= 24 ? 1 : 0,
                textShadow: "0 4px 18px rgba(0,0,0,0.95)",
              }}
            >
              Dehradun
            </span>
            <span
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 700,
                fontSize: 40,
                letterSpacing: "-0.02em",
                color: "#00E096",
                opacity: frame >= 48 ? 1 : 0,
                textShadow: "0 4px 18px rgba(0,0,0,0.95)",
              }}
            >
              Surgery?
            </span>
          </div>
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 1B: STARK BLACK FLASH INTERCUT ("Ruk jao!" 2.7s - 4.2s, Frames 81-126) */}
      {/* =================================================================== */}
      {frame >= 81 && frame < 126 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#050505",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              textAlign: "center",
              alignItems: "center",
              padding: "0 40px",
            }}
          >
            <span
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 700,
                fontSize: 46,
                letterSpacing: "-0.03em",
                color: "#FFFFFF",
              }}
            >
              Wait.
            </span>
            <span
              style={{
                fontFamily: SERIF_FONT,
                fontWeight: 700,
                fontSize: 58,
                color: "#00E096",
                opacity: frame >= 92 ? 1 : 0,
              }}
            >
              Stop
            </span>
            <span
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 700,
                fontSize: 46,
                letterSpacing: "-0.03em",
                color: "#FFFFFF",
                opacity: frame >= 102 ? 1 : 0,
              }}
            >
              First.
            </span>
          </div>
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 1C: SAHARANPUR RAILWAY STATION POLAROID REVEAL (4.2s - 9.8s, 126-294) */}
      {/* =================================================================== */}
      {frame >= 126 && frame < 294 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 50%, #F4F4F0 0%, #DFDFD8 65%, #C8C8C0 100%)",
          }}
        >
          {/* Subtle 3x3 Grid on the Studio Canvas */}
          <Grid3x3Overlay
            color="rgba(0, 0, 0, 0.08)"
            opacity={pullProgress}
          />

          {/* Top Kinetic Header Above Polaroid Card */}
          {pullProgress > 0.3 && (
            <div
              style={{
                position: "absolute",
                top: 280,
                left: 60,
                right: 60,
                textAlign: "center",
                opacity: pullProgress,
                transform: `translateY(${interpolate(pullProgress, [0.3, 1], [20, 0]).toFixed(1)}px)`,
                zIndex: 25,
              }}
            >
              <div
                style={{
                  fontFamily: SANS_FONT,
                  fontWeight: 600,
                  fontSize: 28,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "#555550",
                  marginBottom: 10,
                }}
              >
                That Same Treatment Is
              </div>
              <div
                style={{
                  fontFamily: SERIF_FONT,
                  fontWeight: 700,
                  fontSize: 72,
                  lineHeight: 1.0,
                  letterSpacing: "-0.02em",
                  color: "#111110",
                }}
              >
                In Saharanpur
              </div>
            </div>
          )}

          {/* White-Bordered Polaroid Frame Containing Full Uncropped Railway Station */}
          <div
            style={{
              position: "absolute",
              top: `${cardTopPct.toFixed(2)}%`,
              left: `${cardLeftPct.toFixed(2)}%`,
              width: `${cardWidthPct.toFixed(2)}%`,
              height: `${cardHeightPct.toFixed(2)}%`,
              border: `${cardBorderPx.toFixed(1)}px solid #FFFFFF`,
              borderRadius: `${cardRadiusPx.toFixed(1)}px`,
              boxShadow:
                pullProgress > 0.1
                  ? "0 28px 65px rgba(0, 0, 0, 0.24), 0 4px 16px rgba(0, 0, 0, 0.1)"
                  : "none",
              overflow: "hidden",
              backgroundColor: "#111",
              zIndex: 20,
            }}
          >
            {/* Full Saharanpur Railway Station Image with Smooth Zoom & Up/Down Glide */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `scale(${stationInnerScale.toFixed(4)}) translateY(${stationInnerPanY.toFixed(1)}px)`,
                transformOrigin: "center center",
              }}
            >
              <Img
                src={staticFile("assets/input/saharanpur_image.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center center",
                }}
              />
            </div>

            {/* Right-Third Split Wipe Previewing SCHARI Hospital (Frames 242..294) */}
            {frame >= 242 && (
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  right: 0,
                  left: `${splitWipe.toFixed(2)}%`,
                  borderLeft: "3px solid #FFFFFF",
                  overflow: "hidden",
                }}
              >
                <Img
                  src={staticFile(
                    "assets/input/charitable_hospital_hospital_Image_main_image_use_thise_as_main.png"
                  )}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              </div>
            )}
          </div>

          {/* Bottom Kinetic Label Below Polaroid Card */}
          {pullProgress > 0.5 && (
            <div
              style={{
                position: "absolute",
                bottom: 340,
                left: 60,
                right: 60,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0 20px",
                opacity: pullProgress,
                zIndex: 25,
              }}
            >
              <span
                style={{
                  fontFamily: SANS_FONT,
                  fontWeight: 700,
                  fontSize: 38,
                  letterSpacing: "-0.02em",
                  color: "#111110",
                }}
              >
                Right Here
              </span>
              <div
                style={{
                  flex: 1,
                  height: 2,
                  backgroundColor: "rgba(0,0,0,0.2)",
                  margin: "0 28px",
                }}
              />
              <span
                style={{
                  fontFamily: SERIF_FONT,
                  fontWeight: 700,
                  fontSize: 44,
                  color: "#159957",
                }}
              >
                Already Available
              </span>
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 1D: STARK WHITE FLASH INTERCUT ("Aur kharcha bhi kaafi kam!" 9.8s-11.5s) */}
      {/* =================================================================== */}
      {frame >= 294 && (
        <AbsoluteFill
          style={{
            background:
              frame < 318
                ? "#050505"
                : "radial-gradient(circle at 50% 50%, #F7F7F5 0%, #DCDCD4 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ textAlign: "center", padding: "0 60px" }}>
            <div
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 700,
                fontSize: 36,
                letterSpacing: "-0.02em",
                color: frame < 318 ? "rgba(255,255,255,0.75)" : "#555550",
                marginBottom: 14,
              }}
            >
              And The Cost Is
            </div>
            <div
              style={{
                fontFamily: SERIF_FONT,
                fontWeight: 700,
                fontSize: 82,
                letterSpacing: "-0.02em",
                color: frame < 318 ? "#FFFFFF" : "#159957",
                lineHeight: 1.0,
              }}
            >
              Much Lower.
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 2: SCHARI HOSPITAL + FAST MULTI-IMAGE SPECIALTY WHIP CUTS & 2x2 GRID
// (11.5s - 20.5s, Global Frames 345 - 615, Local Frames 0 - 270)
// Fixes the 0:16 section completely:
// - 0..95 (11.5s - 14.7s): SCHARI Hospital Exterior Building -> Secondary Angle Split
// - 95..128 (14.7s - 15.8s): "Orthopedics" -> Full-screen orthopedics_cinematic.jpg + Leader Line
// - 128..158 (15.8s - 16.8s): Fast Whip-Pan -> "Joint Replacement" -> joint_replacement_cinematic.jpg + Leader Line
// - 158..182 (16.8s - 17.5s): Fast Whip-Pan -> "Trauma Care" -> trauma_care_cinematic.jpg + Leader Line
// - 182..215 (17.5s - 18.7s): Fast Whip-Pan -> "General Surgery" -> surgery_image.jpeg + Leader Line
// - 215..270 (18.7s - 20.5s): Dynamic 2x2 Multi-Image Grid Collage (like reference_new_one.mp4 00:49 & 00:54) with "All Under One Roof" dead-center!
// ============================================================================
const Scene2FastSpecialtyMontage: React.FC = () => {
  const frame = useCurrentFrame(); // 0..270 (global 345..615)
  const { fps } = useVideoConfig();

  // Helper for fast whip-pan entrance blur
  const getWhipStyle = (startF: number) => {
    const rel = frame - startF;
    const tx = interpolate(rel, [0, 5], [100, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
    const blurX = interpolate(rel, [0, 2, 5], [18, 10, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const scale = interpolate(rel, [0, 35], [1.14, 1.03], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return {
      transform: `translateX(${tx.toFixed(2)}%) scale(${scale.toFixed(4)})`,
      filter: blurX > 0.4 ? `blur(${blurX.toFixed(1)}px 0px)` : undefined,
    };
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080E", overflow: "hidden" }}>
      {/* =================================================================== */}
      {/* 2A: SCHARI HOSPITAL EXTERIOR REVEAL (11.5s - 14.7s, Frames 0 - 95)  */}
      {/* =================================================================== */}
      {frame < 95 && (
        <AbsoluteFill>
          <AbsoluteFill
            style={{
              transform: `scale(${interpolate(frame, [0, 95], [1.12, 1.01]).toFixed(4)})`,
            }}
          >
            <Img
              src={staticFile(
                "assets/input/charitable_hospital_hospital_Image_main_image_use_thise_as_main.png"
              )}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(4,8,16,0.75) 0%, rgba(4,8,16,0.22) 45%, rgba(4,8,16,0.82) 100%)",
              }}
            />
          </AbsoluteFill>

          <Grid3x3Overlay color="rgba(255,255,255,0.16)" />

          <CenterKineticPhrase
            topLabel="Saharanpur Charitable Hospital"
            mainText="SCHARI Hospital"
            bottomLabel="Research Institute • Saharanpur"
            startFrame={4}
            endFrame={93}
            size={76}
            useSerif
          />
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 2B: CUT 1 — ORTHOPEDICS (14.7s - 15.8s, Local Frames 95 - 128)      */}
      {/* =================================================================== */}
      {frame >= 95 && frame < 128 && (
        <AbsoluteFill style={getWhipStyle(95)}>
          <Img
            src={staticFile("assets/input/orthopedics_cinematic.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(4,8,16,0.82) 0%, rgba(4,8,16,0.2) 50%, rgba(4,8,16,0.85) 100%)",
            }}
          />
          <CenterKineticPhrase
            topLabel="01 / Specialty Department"
            mainText="Orthopedics"
            bottomLabel="Bone & Spine Care"
            startFrame={96}
            endFrame={127}
            size={80}
            useSerif
            yOffset={-320}
          />
          <LeaderLine
            startX={540}
            startY={730}
            endX={540}
            endY={960}
            startFrame={99}
            endFrame={127}
            color="#00E096"
          />
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 2C: CUT 2 — JOINT REPLACEMENT (15.8s - 16.8s, Local Frames 128 - 158) */}
      {/* =================================================================== */}
      {frame >= 128 && frame < 158 && (
        <AbsoluteFill style={getWhipStyle(128)}>
          <Img
            src={staticFile("assets/input/joint_replacement_cinematic.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(4,8,16,0.82) 0%, rgba(4,8,16,0.2) 50%, rgba(4,8,16,0.85) 100%)",
            }}
          />
          <CenterKineticPhrase
            topLabel="02 / Specialty Department"
            mainText="Joint Replacement"
            bottomLabel="Total Knee & Hip Implants"
            startFrame={129}
            endFrame={157}
            size={74}
            useSerif
            yOffset={-340}
          />
          <LeaderLine
            startX={540}
            startY={710}
            endX={360}
            endY={920}
            startFrame={132}
            endFrame={157}
            color="#00E096"
          />
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 2D: CUT 3 — TRAUMA CARE (16.8s - 17.5s, Local Frames 158 - 182)     */}
      {/* =================================================================== */}
      {frame >= 158 && frame < 182 && (
        <AbsoluteFill style={getWhipStyle(158)}>
          <Img
            src={staticFile("assets/input/trauma_care_cinematic.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(4,8,16,0.82) 0%, rgba(4,8,16,0.25) 50%, rgba(4,8,16,0.85) 100%)",
            }}
          />
          <CenterKineticPhrase
            topLabel="03 / 24×7 Emergency"
            mainText="Trauma Care"
            bottomLabel="Critical Fracture & Accident Unit"
            startFrame={159}
            endFrame={181}
            size={80}
            useSerif
            yOffset={-320}
          />
          <LeaderLine
            startX={540}
            startY={730}
            endX={640}
            endY={960}
            startFrame={161}
            endFrame={181}
            color="#00E096"
          />
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 2E: CUT 4 — GENERAL SURGERY (17.5s - 18.7s, Local Frames 182 - 215) */}
      {/* =================================================================== */}
      {frame >= 182 && frame < 215 && (
        <AbsoluteFill style={getWhipStyle(182)}>
          <Img
            src={staticFile("assets/input/surgery_image.jpeg")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(4,8,16,0.84) 0%, rgba(4,8,16,0.28) 50%, rgba(4,8,16,0.88) 100%)",
            }}
          />
          <CenterKineticPhrase
            topLabel="04 / Modern Modular OT"
            mainText="General Surgery"
            bottomLabel="Advanced Laparoscopic & Open Surgery"
            startFrame={183}
            endFrame={214}
            size={76}
            useSerif
            yOffset={-320}
          />
          <LeaderLine
            startX={540}
            startY={730}
            endX={540}
            endY={980}
            startFrame={186}
            endFrame={214}
            color="#00E096"
          />
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 2F: 2x2 MULTI-IMAGE COLLAGE ("Sab ek hi jagah par available!" 18.7s-20.5s) */}
      {/* Matches reference_new_one.mp4 00:49 & 00:54 4-panel grid!           */}
      {/* =================================================================== */}
      {frame >= 215 && (
        <AbsoluteFill style={{ backgroundColor: "#000000" }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gridTemplateRows: "1fr 1fr",
              gap: 8,
              padding: 8,
              transform: `scale(${interpolate(
                frame,
                [215, 270],
                [1.08, 1.0]
              ).toFixed(4)})`,
            }}
          >
            {[
              {
                src: "assets/input/orthopedics_cinematic.jpg",
                label: "Orthopedics",
                delay: 215,
              },
              {
                src: "assets/input/joint_replacement_cinematic.jpg",
                label: "Joint Replacement",
                delay: 219,
              },
              {
                src: "assets/input/trauma_care_cinematic.jpg",
                label: "Trauma Care",
                delay: 223,
              },
              {
                src: "assets/input/surgery_image.jpeg",
                label: "General Surgery",
                delay: 227,
              },
            ].map((item, idx) => {
              const cardPop = spring({
                frame: Math.max(0, frame - item.delay),
                fps,
                config: { damping: 14, stiffness: 220, mass: 0.6 },
              });
              return (
                <div
                  key={idx}
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                    borderRadius: 12,
                    overflow: "hidden",
                    opacity: cardPop,
                    transform: `scale(${interpolate(
                      cardPop,
                      [0, 1],
                      [0.9, 1.0]
                    ).toFixed(3)})`,
                  }}
                >
                  <Img
                    src={staticFile(item.src)}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      filter: "brightness(0.68)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: 24,
                      left: 24,
                      right: 24,
                      fontFamily: SANS_FONT,
                      fontWeight: 700,
                      fontSize: 26,
                      color: "#FFFFFF",
                      textShadow: "0 2px 12px rgba(0,0,0,0.95)",
                    }}
                  >
                    {item.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Center-Locked Punchline Over the 2x2 Grid (like "became" at 00:49) */}
          <CenterKineticPhrase
            topLabel="SCHARI Hospital • Saharanpur"
            mainText="All Under One Roof"
            bottomLabel="Available Right Here"
            startFrame={220}
            endFrame={270}
            size={72}
            useSerif
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 3: DR. SAAMARTHYA GUPTA — MULTI-SHOT VIRTUAL CAMERA + EDITORIAL CALLOUTS
// (20.5s - 29.5s, Global Frames 615 - 885, Local Frames 0 - 270)
// Combines /static-photo-camera + reference_new_one.mp4 multi-photo storytelling:
// - 0..50 (20.5s - 22.2s): Secondary clinical portrait (saamarthya gupta_doctor.jpeg) framed on dark studio canvas with "Bone & Joint Surgery"
// - 50..145 (22.2s - 25.3s): Fast Flash Pullback into Primary High-Res Portrait (samarthya_gupta_main_more_clear_iamge.png) with "Dr. Saamarthya Gupta" & "MS • Fellowship in Joint Replacement"
// - 145..270 (25.3s - 29.5s): Wide Master Portrait + Pill Progress Bar / "10+ Years Experience"
// ============================================================================
const Scene3DoctorShowcase: React.FC = () => {
  const frame = useCurrentFrame(); // 0..270 (global 615..885)
  const { fps } = useVideoConfig();

  // Flash transition at Frame 50 when switching from clinical portrait to primary studio portrait
  const flashOpacity = interpolate(frame, [48, 51, 57], [0, 0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Virtual camera on Primary Portrait (Frames 50..270)
  const docScale = interpolate(
    frame,
    [50, 135, 145, 270],
    [1.12, 1.18, 1.03, 1.0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );
  const docPanY = interpolate(
    frame,
    [50, 135, 145, 270],
    [140, 115, 125, 110],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080E", overflow: "hidden" }}>
      {/* =================================================================== */}
      {/* 3A: CLINICAL INTRODUCTION (20.5s - 22.2s, Local Frames 0 - 50)      */}
      {/* =================================================================== */}
      {frame < 51 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 45%, #162032 0%, #070B12 100%)",
          }}
        >
          <Grid3x3Overlay color="rgba(255,255,255,0.1)" />

          {/* Floating White-Bordered Clinical Photo Card */}
          <div
            style={{
              position: "absolute",
              top: "20%",
              left: "12%",
              width: "76%",
              height: "52%",
              border: "8px solid #FFFFFF",
              borderRadius: 16,
              overflow: "hidden",
              boxShadow: "0 28px 65px rgba(0,0,0,0.65)",
              transform: `scale(${interpolate(frame, [0, 50], [0.94, 1.02]).toFixed(4)})`,
            }}
          >
            <Img
              src={staticFile("assets/input/saamarthya gupta_doctor.jpeg")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 20%",
              }}
            />
          </div>

          <CenterKineticPhrase
            topLabel="For Joint Replacement &"
            mainText="Bone Surgery"
            bottomLabel="Meet Our Specialist"
            startFrame={2}
            endFrame={49}
            size={68}
            useSerif
            yOffset={520}
          />
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 3B & 3C: PRIMARY PORTRAIT OF DR. SAAMARTHYA GUPTA (Frames 50 - 270)  */}
      {/* =================================================================== */}
      {frame >= 50 && (
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              inset: -40,
              transform: `scale(${docScale.toFixed(4)}) translateY(${docPanY.toFixed(1)}px)`,
              transformOrigin: "center 38%",
            }}
          >
            <Img
              src={staticFile(
                "assets/input/samarthya_gupta_main_more_clear_iamge.png"
              )}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            {/* Clean Top & Bottom Vignettes so face stays 100% clear */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(5,8,14,0.88) 0%, rgba(5,8,14,0.08) 28%, rgba(5,8,14,0.08) 62%, rgba(5,8,14,0.94) 100%)",
              }}
            />
          </div>

          {/* Top Dual-Font Editorial Callout (/typography-sequence) */}
          <div
            style={{
              position: "absolute",
              top: 130,
              left: 76,
              right: 76,
              zIndex: 35,
            }}
          >
            <div
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 600,
                fontSize: 25,
                letterSpacing: "0.06em",
                color: "#00E096",
                marginBottom: 8,
                textShadow: "0 2px 12px rgba(0,0,0,0.95)",
              }}
            >
              Lead Orthopedic Surgeon
            </div>
            <div
              style={{
                fontFamily: SERIF_FONT,
                fontWeight: 700,
                fontSize: 78,
                lineHeight: 1.0,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                textShadow:
                  "0 0 22px rgba(255,255,255,0.45), 0 4px 18px rgba(0,0,0,0.95)",
              }}
            >
              Dr. Saamarthya Gupta
            </div>
            <div
              style={{
                width: interpolate(frame, [56, 68], [0, 160], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
                height: 2,
                backgroundColor: "rgba(255,255,255,0.85)",
                margin: "14px 0 12px 0",
                boxShadow: "0 0 10px rgba(255,255,255,0.6)",
              }}
            />
            <div
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 600,
                fontSize: 26,
                letterSpacing: "0.04em",
                color: "rgba(255,255,255,0.92)",
                textShadow: "0 2px 12px rgba(0,0,0,0.95)",
              }}
            >
              MS (Ortho) • Fellowship in Joint Replacement
            </div>
          </div>

          {/* Bottom Experience Callout (Frames 140..270: "10+ saal se zyada ka experience") */}
          {frame >= 140 && (
            <div
              style={{
                position: "absolute",
                bottom: 180,
                left: 76,
                right: 76,
                textAlign: "center",
                transform: `translateY(${interpolate(
                  spring({
                    frame: frame - 140,
                    fps,
                    config: { damping: 13, stiffness: 200 },
                  }),
                  [0, 1],
                  [24, 0]
                ).toFixed(1)}px)`,
                zIndex: 35,
              }}
            >
              <div
                style={{
                  fontFamily: SERIF_FONT,
                  fontWeight: 700,
                  fontSize: 92,
                  lineHeight: 1.0,
                  color: "#00E096",
                  textShadow:
                    "0 0 28px rgba(0, 224, 150, 0.55), 0 4px 18px rgba(0,0,0,0.95)",
                }}
              >
                10+ Years
              </div>
              <div
                style={{
                  fontFamily: SANS_FONT,
                  fontWeight: 700,
                  fontSize: 28,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#FFFFFF",
                  marginTop: 10,
                  textShadow: "0 2px 12px rgba(0,0,0,0.95)",
                }}
              >
                Surgical Experience
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* High-Exposure Camera Flash Overlay */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: flashOpacity,
            pointerEvents: "none",
            zIndex: 50,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SCENE 4: ₹100 CONSULTATION & SIGNATURE SPLIT-WORD ENDING
// (29.5s - 39.72s, Global Frames 885 - 1192, Local Frames 0 - 307)
// Mirrors reference_new_one.mp4 00:16 ("$43 Million") & 01:14-01:19 ("comment “GUIDE”" + Split Card):
// - 0..100 (29.5s - 32.8s): Photorealistic Consultation Desk (consultation_cinematic.jpg) with giant center-locked "₹100" ("Consultation ka kharcha sirf ₹100 hai!")
// - 100..150 (32.8s - 34.5s): Stark Black -> White Flash Intercut ("Toh ab faisla aapka hai!")
// - 150..307 (34.5s - 39.72s): Clean Radial Studio Canvas with "Before Dehradun" -> "Consult “SCHARI”" and a center framed card flanked by "Saharanpur" [CARD] "₹100 OPD"!
// ============================================================================
const Scene4ConsultationAndEnding: React.FC = () => {
  const frame = useCurrentFrame(); // 0..307 (global 885..1192)
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: "#050505", overflow: "hidden" }}>
      {/* =================================================================== */}
      {/* 4A: PHOTOREALISTIC CONSULTATION DESK + CENTER "₹100" (Frames 0-100) */}
      {/* =================================================================== */}
      {frame < 100 && (
        <AbsoluteFill>
          <AbsoluteFill
            style={{
              transform: `scale(${interpolate(frame, [0, 100], [1.14, 1.02]).toFixed(4)})`,
            }}
          >
            <Img
              src={staticFile("assets/input/consultation_cinematic.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(180deg, rgba(4,8,16,0.78) 0%, rgba(4,8,16,0.38) 50%, rgba(4,8,16,0.85) 100%)",
              }}
            />
          </AbsoluteFill>

          <CenterKineticPhrase
            topLabel="OPD Consultation Fee"
            mainText="₹100 Only"
            bottomLabel="Sirf Ek Sau Rupaye"
            startFrame={4}
            endFrame={98}
            size={108}
            useSerif
            accentColor="#00E096"
          />

          <LeaderLine
            startX={540}
            startY={1080}
            endX={760}
            endY={1220}
            startFrame={14}
            endFrame={98}
            color="#FFFFFF"
          />
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 4B: STARK BLACK -> WHITE FLASH ("Toh ab faisla aapka hai!" 100-150) */}
      {/* =================================================================== */}
      {frame >= 100 && frame < 150 && (
        <AbsoluteFill
          style={{
            background:
              frame < 124
                ? "#050505"
                : "radial-gradient(circle at 50% 50%, #F7F7F5 0%, #DCDCD4 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ textAlign: "center", padding: "0 60px" }}>
            <div
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 700,
                fontSize: 64,
                letterSpacing: "-0.03em",
                color: frame < 124 ? "#FFFFFF" : "#111110",
              }}
            >
              {frame < 124 ? "Now The Choice" : "Is Yours."}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* =================================================================== */}
      {/* 4C: SIGNATURE REFERENCE ENDING (34.5s - 39.72s, Frames 150 - 307)   */}
      {/* Mirrors reference_new_one.mp4 01:16 - 01:19 ("comment “GUIDE”" +    */}
      {/* center object flanked by left & right words!)                        */}
      {/* =================================================================== */}
      {frame >= 150 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 50%, #F7F7F4 0%, #E2E2DA 65%, #CCCCC2 100%)",
          }}
        >
          <Grid3x3Overlay color="rgba(0,0,0,0.06)" />

          {/* Top Stack: "Before Dehradun" / Giant Bold “SCHARI” */}
          <div
            style={{
              position: "absolute",
              top: 230,
              left: 60,
              right: 60,
              textAlign: "center",
              transform: `scale(${interpolate(
                spring({
                  frame: frame - 150,
                  fps,
                  config: { damping: 14, stiffness: 200 },
                }),
                [0, 1],
                [0.9, 1.0]
              ).toFixed(3)})`,
            }}
          >
            <div
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 600,
                fontSize: 34,
                letterSpacing: "-0.02em",
                color: "#333330",
                marginBottom: 4,
              }}
            >
              Before Traveling To Dehradun
            </div>
            <div
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 900,
                fontSize: 104,
                letterSpacing: "-0.04em",
                lineHeight: 1.0,
                color: "#111110",
              }}
            >
              “SCHARI”
            </div>
          </div>

          {/* Center Split Layout: Left Word | Framed Hospital Card | Right Word */}
          <div
            style={{
              position: "absolute",
              top: "54%",
              left: 40,
              right: 40,
              transform: "translateY(-50%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 28,
            }}
          >
            <span
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 700,
                fontSize: 36,
                letterSpacing: "-0.02em",
                color: "#111110",
                width: 220,
                textAlign: "right",
              }}
            >
              {frame < 225 ? "Consult" : "Saharanpur"}
            </span>

            {/* Center Framed Hospital + Doctor Dual Card */}
            <div
              style={{
                width: 420,
                height: 500,
                border: "10px solid #FFFFFF",
                borderRadius: 20,
                overflow: "hidden",
                boxShadow: "0 28px 65px rgba(0, 0, 0, 0.24)",
                position: "relative",
                backgroundColor: "#0B111E",
                transform: `scale(${interpolate(
                  spring({
                    frame: Math.max(0, frame - 160),
                    fps,
                    config: { damping: 12, stiffness: 200 },
                  }),
                  [0, 1],
                  [0.85, 1.0]
                ).toFixed(3)})`,
              }}
            >
              <Img
                src={staticFile(
                  "assets/input/charitable_hospital_hospital_Image_main_image_use_thise_as_main.png"
                )}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </div>

            <span
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 700,
                fontSize: 36,
                letterSpacing: "-0.02em",
                color: "#159957",
                width: 220,
                textAlign: "left",
              }}
            >
              {frame < 225 ? "First" : "₹100 OPD"}
            </span>
          </div>

          {/* Bottom Full Official Hospital Title */}
          <div
            style={{
              position: "absolute",
              bottom: 210,
              left: 60,
              right: 60,
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontFamily: SERIF_FONT,
                fontWeight: 700,
                fontSize: 38,
                color: "#111110",
                marginBottom: 6,
              }}
            >
              Saharanpur Charitable Hospital
            </div>
            <div
              style={{
                fontFamily: SANS_FONT,
                fontWeight: 600,
                fontSize: 24,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: "#159957",
              }}
            >
              & Research Institute (SCHARI)
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// MASTER COMPOSITION EXPORT (1,192 Frames = 39.72s @ 30 fps)
// ============================================================================
export const SchariReelMaster: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#050505" }}>
      {/* Master Voice Recording Audio (100% Original Speed) */}
      <Audio src={staticFile("assets/input/wav_useThise.wav")} />

      {/* Scene 1: 3x3 Grid Unblur + Saharanpur Polaroid Reveal (0.0s - 11.5s) */}
      <Sequence from={0} durationInFrames={345}>
        <Scene1HookAndLocal />
      </Sequence>

      {/* Scene 2: SCHARI + 4 Fast Specialty Whip-Cuts + 2x2 Grid (11.5s - 20.5s) */}
      <Sequence from={345} durationInFrames={270}>
        <Scene2FastSpecialtyMontage />
      </Sequence>

      {/* Scene 3: Dr. Saamarthya Gupta Multi-Shot Showcase (20.5s - 29.5s) */}
      <Sequence from={615} durationInFrames={270}>
        <Scene3DoctorShowcase />
      </Sequence>

      {/* Scene 4: ₹100 Consultation + Signature Split-Word Ending (29.5s - 39.72s) */}
      <Sequence from={885} durationInFrames={307}>
        <Scene4ConsultationAndEnding />
      </Sequence>
    </AbsoluteFill>
  );
};
