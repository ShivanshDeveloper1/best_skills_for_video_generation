import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ============================================================================
// FONT LOADING (Editorial Serif Bold + Geometric Sans SemiBold/Bold)
// ============================================================================
const SERIF_FONT = "'GeorgiaCustom', 'Georgia', 'Playfair Display', serif";
const SANS_FONT = "'InterCustom', 'PoppinsCustom', 'Segoe UI', sans-serif";

let fontsLoaded = false;

const useEditorialFonts = () => {
  const [handle] = useState(() => delayRender("Loading editorial fonts"));

  useEffect(() => {
    if (fontsLoaded) {
      continueRender(handle);
      return;
    }

    const load = async () => {
      try {
        const georgiaBold = new FontFace(
          "GeorgiaCustom",
          `url(${staticFile("fonts/GeorgiaBold.ttf")})`,
          { weight: "700", style: "normal" }
        );
        const georgiaItalic = new FontFace(
          "GeorgiaCustom",
          `url(${staticFile("fonts/GeorgiaBoldItalic.ttf")})`,
          { weight: "700", style: "italic" }
        );
        const interSemiBold = new FontFace(
          "InterCustom",
          `url(${staticFile("fonts/Inter-SemiBold.ttf")})`,
          { weight: "600", style: "normal" }
        );
        const interBold = new FontFace(
          "InterCustom",
          `url(${staticFile("fonts/Inter-Bold.ttf")})`,
          { weight: "700", style: "normal" }
        );
        const poppinsBold = new FontFace(
          "PoppinsCustom",
          `url(${staticFile("fonts/Poppins-Bold.ttf")})`,
          { weight: "700", style: "normal" }
        );

        const loaded = await Promise.all([
          georgiaBold.load(),
          georgiaItalic.load(),
          interSemiBold.load(),
          interBold.load(),
          poppinsBold.load(),
        ]);
        loaded.forEach((f) => document.fonts.add(f));
        fontsLoaded = true;
        continueRender(handle);
      } catch (e) {
        console.warn("Font fallback:", e);
        continueRender(handle);
      }
    };

    load();
  }, [handle]);
};

// ============================================================================
// SKILL 3: /typography-sequence — Editorial Callout & Animated Leader Line
// ============================================================================
interface LeaderLineProps {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  startFrame: number;
  endFrame?: number;
  durationFrames?: number;
  color?: string;
}

const LeaderLine: React.FC<LeaderLineProps> = ({
  startX,
  startY,
  endX,
  endY,
  startFrame,
  endFrame = 9999,
  durationFrames = 8,
  color = "rgba(255, 255, 255, 0.85)",
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > endFrame) return null;

  const progress = interpolate(
    frame,
    [startFrame, startFrame + durationFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  const fadeOut =
    endFrame < 9000
      ? interpolate(frame, [endFrame - 6, endFrame], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const length = Math.hypot(endX - startX, endY - startY);

  return (
    <svg
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 28,
        opacity: fadeOut,
      }}
    >
      <line
        x1={startX}
        y1={startY}
        x2={endX}
        y2={endY}
        stroke={color}
        strokeWidth={1.8}
        strokeDasharray={length}
        strokeDashoffset={length * (1 - progress)}
        style={{ filter: "drop-shadow(0 0 6px rgba(255, 255, 255, 0.45))" }}
      />
      {progress > 0.92 && (
        <circle
          cx={endX}
          cy={endY}
          r={4}
          fill={color}
          style={{ filter: "drop-shadow(0 0 8px rgba(255, 255, 255, 0.8))" }}
        />
      )}
    </svg>
  );
};

interface EditorialCalloutProps {
  serifLines: string[];
  sansTop?: string;
  sansBottom?: string;
  top: number | string;
  left?: number | string;
  right?: number | string;
  align?: "left" | "right" | "center";
  startFrame: number;
  endFrame: number;
  theme?: "dark" | "light";
  serifSize?: number;
  showQuoteMark?: boolean;
}

const EditorialCallout: React.FC<EditorialCalloutProps> = ({
  serifLines,
  sansTop,
  sansBottom,
  top,
  left,
  right,
  align = "left",
  startFrame,
  endFrame,
  theme = "dark",
  serifSize = 78,
  showQuoteMark = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame || frame > endFrame) return null;

  const enterSpring = spring({
    frame: Math.max(0, frame - startFrame),
    fps,
    config: { damping: 14, stiffness: 175, mass: 0.75 },
  });

  const exitProgress = interpolate(frame, [endFrame - 7, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const opacity = enterSpring * (1 - exitProgress);
  const translateY =
    interpolate(enterSpring, [0, 1], [22, 0]) - exitProgress * 14;

  const ruleProgress = interpolate(
    frame,
    [startFrame + 3, startFrame + 12],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    }
  );

  const isDark = theme === "dark";
  const primaryColor = isDark ? "#FFFFFF" : "#141413";
  const secondaryColor = isDark ? "rgba(255,255,255,0.9)" : "#199A4C";
  const textShadow = isDark
    ? "0 0 20px rgba(255,255,255,0.52), 0 4px 18px rgba(0,0,0,0.92)"
    : "0 2px 12px rgba(0,0,0,0.06)";

  const flexAlign =
    align === "right"
      ? "flex-end"
      : align === "center"
      ? "center"
      : "flex-start";

  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        right,
        textAlign: align,
        display: "flex",
        flexDirection: "column",
        alignItems: flexAlign,
        zIndex: 26,
        opacity,
        transform: `translateY(${translateY.toFixed(2)}px)`,
        pointerEvents: "none",
      }}
    >
      {/* Localized Backdrop Vignette for Dark Theme Readability */}
      {isDark && (
        <div
          style={{
            position: "absolute",
            inset: "-45px -65px",
            background:
              "radial-gradient(ellipse at center, rgba(4,6,12,0.68) 0%, rgba(4,6,12,0.28) 52%, rgba(0,0,0,0) 78%)",
            zIndex: -1,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Optional Opening Editorial Quote Mark */}
      {showQuoteMark && (
        <span
          style={{
            fontFamily: SERIF_FONT,
            fontWeight: 700,
            fontSize: serifSize * 1.15,
            lineHeight: 0.65,
            color: isDark ? "rgba(255,255,255,0.48)" : "rgba(25,154,76,0.4)",
            marginBottom: 8,
            userSelect: "none",
          }}
        >
          “
        </span>
      )}

      {/* Optional Top Geometric Sans Connector */}
      {sansTop && (
        <span
          style={{
            fontFamily: SANS_FONT,
            fontWeight: 600,
            fontSize: 27,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: secondaryColor,
            marginBottom: 8,
            textShadow: isDark ? "0 2px 12px rgba(0,0,0,0.9)" : "none",
          }}
        >
          {sansTop}
        </span>
      )}

      {/* Primary Editorial Serif Display Lines (Staggered 4 frames per line) */}
      {serifLines.map((line, idx) => {
        const lineFrame = Math.max(0, frame - (startFrame + idx * 4));
        const lineSpring = spring({
          frame: lineFrame,
          fps,
          config: { damping: 14, stiffness: 185, mass: 0.7 },
        });
        const lineBlur = interpolate(lineSpring, [0, 1], [6, 0]);

        return (
          <span
            key={idx}
            style={{
              fontFamily: SERIF_FONT,
              fontWeight: 700,
              fontSize: serifSize,
              lineHeight: 1.0,
              letterSpacing: "-0.015em",
              color: primaryColor,
              textShadow,
              opacity: lineSpring,
              transform: `translateY(${interpolate(
                lineSpring,
                [0, 1],
                [14, 0]
              ).toFixed(1)}px)`,
              filter:
                lineBlur > 0.2 ? `blur(${lineBlur.toFixed(1)}px)` : undefined,
              display: "inline-block",
            }}
          >
            {line}
          </span>
        );
      })}

      {/* Thin 1.5px Horizontal Divider Rule */}
      <div
        style={{
          width: interpolate(ruleProgress, [0, 1], [0, 130]),
          height: 2,
          backgroundColor: isDark
            ? "rgba(255, 255, 255, 0.8)"
            : "rgba(25, 154, 76, 0.75)",
          margin: "14px 0 12px 0",
          boxShadow: isDark
            ? "0 0 12px rgba(255, 255, 255, 0.55)"
            : "none",
        }}
      />

      {/* Optional Bottom Geometric Sans Connector */}
      {sansBottom && (
        <span
          style={{
            fontFamily: SANS_FONT,
            fontWeight: 600,
            fontSize: 26,
            letterSpacing: "0.07em",
            textTransform: "uppercase",
            color: secondaryColor,
            textShadow: isDark ? "0 2px 12px rgba(0,0,0,0.9)" : "none",
          }}
        >
          {sansBottom}
        </span>
      )}
    </div>
  );
};

// ============================================================================
// SKILL 1: /speaker-focus-box — First 8 Seconds (Frames 0..240)
// Variant A: Duotone Emerald Striped Backdrop + Dynamic Face-Tracking Box
//            Morphing at 5.2s (Frame 156) into Floating Rounded Card on Cream
// ============================================================================
const FACE_TRACK_FRAMES = [
  0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132, 144, 156, 180, 210, 240,
];
// Exact face top-left X% and Y% for a 28% x 16.5% focus box centered on the speaker's face
const FACE_TRACK_X = [
  32.5, 34.5, 40.5, 45.0, 46.5, 45.0, 41.0, 36.5, 29.0, 24.5, 26.5, 27.0, 26.5,
  27.5, 34.0, 31.0, 31.0,
];
const FACE_TRACK_Y = [
  33.0, 33.2, 34.0, 35.0, 35.4, 35.2, 34.5, 34.0, 41.5, 43.0, 33.5, 33.0, 33.0,
  33.2, 34.0, 33.5, 33.5,
];

const FourLeafCloverBadge: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <svg
    width={86}
    height={86}
    viewBox="0 0 100 100"
    style={{
      transform: `scale(${scale})`,
      filter: "drop-shadow(0 6px 16px rgba(25, 154, 76, 0.35))",
    }}
  >
    <g fill="#199A4C">
      <circle cx="36" cy="36" r="20" />
      <circle cx="64" cy="36" r="20" />
      <circle cx="36" cy="64" r="20" />
      <circle cx="64" cy="64" r="20" />
      <path
        d="M50 65 Q53 84 64 94"
        stroke="#199A4C"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  </svg>
);

const OpeningSpeakerFocusScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Smoothly interpolated face box position
  const boxX = interpolate(frame, FACE_TRACK_FRAMES, FACE_TRACK_X, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const boxY = interpolate(frame, FACE_TRACK_FRAMES, FACE_TRACK_Y, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const boxW = 28.5;
  const boxH = 16.5;

  // At Frame 156 (5.20s, when he says "Dekho, is website ka naam hai Captions.ai"),
  // morph from full-bleed duotone + face focus window into the floating rounded card on #EBEBE6
  const morphProgress = interpolate(frame, [154, 164], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Current window geometry (% of 1080x1920)
  const winLeftPct = interpolate(morphProgress, [0, 1], [boxX, 8]);
  const winTopPct = interpolate(morphProgress, [0, 1], [boxY, 37]);
  const winWidthPct = interpolate(morphProgress, [0, 1], [boxW, 84]);
  const winHeightPct = interpolate(morphProgress, [0, 1], [boxH, 27]);
  const borderRadiusPx = interpolate(morphProgress, [0, 1], [0, 20]);

  // Inside the floating card (morphProgress === 1), we show a well-framed medium shot of the speaker & laptop
  const innerScale = interpolate(morphProgress, [0, 1], [1.0, 0.86]);
  const innerOffsetX = interpolate(
    morphProgress,
    [0, 1],
    [-(boxX / 100) * 1080, -10]
  );
  const innerOffsetY = interpolate(
    morphProgress,
    [0, 1],
    [-(boxY / 100) * 1920, -540]
  );

  // Clover badge & timeline axis entrance after card morph (frames 162..240)
  const cardBadgeSpring = spring({
    frame: Math.max(0, frame - 160),
    fps,
    config: { damping: 12, stiffness: 180, mass: 0.7 },
  });

  const axisProgress = interpolate(frame, [166, 178], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Exit upward whip at the end of the 8s scene (frames 235..240)
  const exitWhipY = interpolate(frame, [235, 240], [0, -100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.7, 0, 0.84, 0),
  });
  const exitBlurY = interpolate(frame, [235, 238, 240], [0, 10, 16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const faceCenterPxX = ((winLeftPct + winWidthPct / 2) / 100) * 1080;
  const faceTopPxY = (winTopPct / 100) * 1920;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EBEBE6",
        transform: `translateY(${exitWhipY.toFixed(2)}%)`,
        filter:
          exitBlurY > 0.5 ? `blur(0px ${exitBlurY.toFixed(1)}px)` : undefined,
        overflow: "hidden",
      }}
    >
      {/* 1. Duotone Emerald-Green Blurred + Venetian Striped Background Layer (Frames 0..164) */}
      {morphProgress < 0.99 && (
        <AbsoluteFill
          style={{
            opacity: 1 - morphProgress,
            filter:
              "grayscale(100%) sepia(100%) hue-rotate(95deg) saturate(330%) brightness(0.66) contrast(1.12) blur(4px)",
          }}
        >
          <OffthreadVideo
            src={staticFile("generated/video/clean_first_8s.mp4")}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          {/* Clean upper room plate during frames 0..65 so the background has zero trace of "55,000" */}
          {frame < 66 && (
            <Img
              src={staticFile("generated/frames/clean_bg_plate.png")}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                WebkitMaskImage:
                  "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 46%, rgba(0,0,0,0) 54%)",
                maskImage:
                  "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 46%, rgba(0,0,0,0) 54%)",
              }}
            />
          )}
          {/* Vertical Venetian Blind Columns Overlay */}
          <AbsoluteFill
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.24) 0px, rgba(0, 0, 0, 0.24) 18px, transparent 18px, transparent 36px)",
              pointerEvents: "none",
            }}
          />
        </AbsoluteFill>
      )}

      {/* 2. Clipped Full-Color Face Focus Box -> Morphs into Floating Rounded Card */}
      <div
        style={{
          position: "absolute",
          left: `${winLeftPct.toFixed(2)}%`,
          top: `${winTopPct.toFixed(2)}%`,
          width: `${winWidthPct.toFixed(2)}%`,
          height: `${winHeightPct.toFixed(2)}%`,
          borderRadius: `${borderRadiusPx.toFixed(1)}px`,
          border:
            morphProgress < 0.5
              ? "2.5px solid #28B463"
              : "1.5px solid rgba(0, 0, 0, 0.08)",
          boxShadow:
            morphProgress > 0.2
              ? "0 20px 48px rgba(0, 0, 0, 0.14)"
              : "0 0 24px rgba(40, 180, 99, 0.35)",
          overflow: "hidden",
          zIndex: 15,
          backgroundColor: "#111",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 1080,
            height: 1920,
            left: innerOffsetX,
            top: innerOffsetY,
            transform: `scale(${innerScale.toFixed(4)})`,
            transformOrigin: "top left",
          }}
        >
          <OffthreadVideo
            src={staticFile("generated/video/clean_first_8s.mp4")}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
      </div>

      {/* 3. Corner Clover Badge Docked on Floating Card (Frames 160..240) */}
      {morphProgress > 0.4 && (
        <div
          style={{
            position: "absolute",
            right: 48,
            top: "33.8%",
            zIndex: 22,
            transform: `scale(${cardBadgeSpring.toFixed(3)})`,
          }}
        >
          <FourLeafCloverBadge />
        </div>
      )}

      {/* 4. Timeline Axis + 3 Sequential Green Tick Marks Below Card (Frames 166..240) */}
      {frame >= 166 && (
        <div
          style={{
            position: "absolute",
            top: "69.5%",
            left: 110,
            right: 110,
            height: 60,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 20,
          }}
        >
          {/* Horizontal Axis Line */}
          <div
            style={{
              width: "100%",
              height: 3,
              backgroundColor: "#3A3A38",
              transform: `scaleX(${axisProgress.toFixed(3)})`,
              transformOrigin: "left center",
            }}
          />
          {/* 3 Green Tick Marks */}
          {[0.22, 0.5, 0.78].map((pos, idx) => {
            const tickSpring = spring({
              frame: Math.max(0, frame - (172 + idx * 6)),
              fps,
              config: { damping: 11, stiffness: 220, mass: 0.6 },
            });
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: `${pos * 100}%`,
                  width: 5,
                  height: 36,
                  backgroundColor: "#199A4C",
                  borderRadius: 2,
                  transform: `scaleY(${tickSpring.toFixed(3)})`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* 5. Synchronized English-Only /typography-sequence Callouts (0..8s) */}
      {/* Callout 1 (0.3s - 2.0s): "Website Clone" when he says "is website ka clone" */}
      <EditorialCallout
        serifLines={["Website", "Clone"]}
        top={230}
        left={76}
        align="left"
        startFrame={9}
        endFrame={60}
        theme="dark"
        serifSize={82}
      />
      <LeaderLine
        startX={340}
        startY={415}
        endX={faceCenterPxX}
        endY={faceTopPxY}
        startFrame={15}
        endFrame={58}
      />

      {/* Callout 2 (2.8s - 5.1s): "Website" when he says "meri yeh website" */}
      <EditorialCallout
        serifLines={["Website"]}
        top={260}
        left={76}
        align="left"
        startFrame={84}
        endFrame={152}
        theme="dark"
        serifSize={88}
      />
      <LeaderLine
        startX={380}
        startY={365}
        endX={faceCenterPxX}
        endY={faceTopPxY}
        startFrame={90}
        endFrame={150}
      />

      {/* Callout 3 (5.3s - 7.9s): "Website / Captions.ai" on Cream Canvas above Floating Card */}
      <EditorialCallout
        sansTop="Website"
        serifLines={["Captions.ai"]}
        top={265}
        left={80}
        right={80}
        align="center"
        startFrame={159}
        endFrame={237}
        theme="light"
        serifSize={92}
      />
    </AbsoluteFill>
  );
};

// ============================================================================
// SKILL 2: /cinematic-motion — Minimalist Motion Graphics (8.00s - 17.30s)
// Sequence duration: 279 frames (Global frames 240..519)
// ============================================================================
interface GhostWord {
  text: string;
  activateFrame: number; // relative to Sequence start (frame 0 = 8.0s)
  isEmphasis?: boolean;
  lineBreakAfter?: boolean;
}

const STAGE_1_WORDS: GhostWord[] = [
  // 8.1s (rel frame 3): "Features"
  { text: "Features", activateFrame: 3, isEmphasis: true, lineBreakAfter: true },
  // 9.5s (rel frame 45): "AI Caption Generation"
  { text: "AI", activateFrame: 45 },
  { text: "Caption", activateFrame: 49, isEmphasis: true },
  { text: "Generation", activateFrame: 54, lineBreakAfter: true },
  // 10.4s (rel frame 72): "Audio Generation"
  { text: "Audio", activateFrame: 72, isEmphasis: true },
  { text: "Generation", activateFrame: 77 },
];

const STAGE_2_WORDS: GhostWord[] = [
  // 12.1s (rel frame 123): "Record"
  { text: "Record", activateFrame: 123, lineBreakAfter: true },
  // 13.2s (rel frame 156): "Trimming" / "Sound Trimming"
  { text: "Trimming", activateFrame: 156 },
  { text: "Sound", activateFrame: 168, isEmphasis: true },
  { text: "Trimming", activateFrame: 173, isEmphasis: true, lineBreakAfter: true },
  // 14.8s (rel frame 204): "B-Roll Generation"
  { text: "B-Roll", activateFrame: 204, isEmphasis: true },
  { text: "Generation", activateFrame: 210, lineBreakAfter: true },
  // 15.8s (rel frame 234): "Image Asset Generation"
  { text: "Image", activateFrame: 234 },
  { text: "Asset", activateFrame: 239, isEmphasis: true },
  { text: "Generation", activateFrame: 244 },
];

const GhostBlurWordBlock: React.FC<{ words: GhostWord[]; top: number }> = ({
  words,
  top,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Group into lines
  const lines: GhostWord[][] = [];
  let current: GhostWord[] = [];
  words.forEach((w) => {
    current.push(w);
    if (w.lineBreakAfter) {
      lines.push(current);
      current = [];
    }
  });
  if (current.length > 0) lines.push(current);

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 64,
        right: 64,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 28,
        zIndex: 20,
      }}
    >
      {lines.map((line, lIdx) => (
        <div
          key={lIdx}
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "baseline",
            columnGap: 26,
            rowGap: 12,
          }}
        >
          {line.map((w, wIdx) => {
            const progress = interpolate(
              frame,
              [w.activateFrame, w.activateFrame + 5],
              [0, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );

            const popSpring = spring({
              frame: Math.max(0, frame - w.activateFrame),
              fps,
              config: { damping: 12, stiffness: 210, mass: 0.65 },
            });

            const blurPx = interpolate(progress, [0, 1], [4.5, 0]);
            const scale = w.isEmphasis
              ? interpolate(popSpring, [0, 1], [0.92, 1.12])
              : interpolate(popSpring, [0, 1], [0.96, 1.0]);

            const activeColor = w.isEmphasis ? "#199A4C" : "#141413";
            const ghostColor = "rgba(20, 20, 19, 0.20)";

            return (
              <span
                key={wIdx}
                style={{
                  fontFamily: w.isEmphasis ? SERIF_FONT : SANS_FONT,
                  fontWeight: w.isEmphasis ? 700 : 600,
                  fontSize: w.isEmphasis ? 66 : 50,
                  lineHeight: 1.12,
                  letterSpacing: w.isEmphasis ? "-0.01em" : "-0.015em",
                  color: progress > 0.5 ? activeColor : ghostColor,
                  opacity: interpolate(progress, [0, 1], [0.38, 1]),
                  filter:
                    blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
                  transform: `scale(${scale.toFixed(3)})`,
                  margin: w.isEmphasis ? "0 8px" : "0",
                  textShadow:
                    w.isEmphasis && progress > 0.8
                      ? "0 0 24px rgba(25, 154, 76, 0.22)"
                      : "none",
                  display: "inline-block",
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const CinematicMotionScene: React.FC = () => {
  const frame = useCurrentFrame(); // 0..279 (8.00s..17.30s)
  const { fps } = useVideoConfig();

  // Entrance vertical whip-pan (frames 0..5)
  const enterY = interpolate(frame, [0, 5], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const enterBlur = interpolate(frame, [0, 2, 5], [14, 8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Mid-scene vertical whip transition at frame 108 (11.6s) between Stage 1 and Stage 2
  const midWhipOut = interpolate(frame, [104, 109], [0, -100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.7, 0, 0.84, 0),
  });
  const midWhipIn = interpolate(frame, [109, 114], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const midBlur = interpolate(frame, [104, 109, 114], [0, 14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Exit whip-pan at frame 273..279
  const exitY = interpolate(frame, [273, 279], [0, -100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.7, 0, 0.84, 0),
  });
  const exitBlur = interpolate(frame, [273, 276, 279], [0, 10, 16], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const isStage1 = frame < 109;
  const stageTranslateY =
    frame < 6
      ? enterY
      : frame >= 273
      ? exitY
      : isStage1
      ? midWhipOut
      : midWhipIn;
  const currentBlur = Math.max(enterBlur, midBlur, exitBlur);

  // Stage 1: Geometric Compass Circle + 4-Leaf Clover Pop
  const cloverLeaves = [
    { cx: 42, cy: 42, delay: 12 },
    { cx: 58, cy: 42, delay: 24 },
    { cx: 42, cy: 58, delay: 36 },
    { cx: 58, cy: 58, delay: 48 },
  ];
  const auraRotation = frame * 0.8;

  // Stage 2: Pill Progress Bar + Rotating Spinner + Flag
  const progressFill = interpolate(
    frame,
    [120, 160, 204, 244, 270],
    [8, 28, 54, 78, 84],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const flagSpring = spring({
    frame: Math.max(0, frame - 198),
    fps,
    config: { damping: 11, stiffness: 200, mass: 0.6 },
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EBEBE6",
        transform: `translateY(${stageTranslateY.toFixed(2)}%)`,
        filter:
          currentBlur > 0.5 ? `blur(0px ${currentBlur.toFixed(1)}px)` : undefined,
        overflow: "hidden",
      }}
    >
      {/* Subtle Drafting Grid Crosshairs */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(0,0,0,0.08) 1.5px, transparent 1.5px)",
          backgroundSize: "48px 48px",
          opacity: 0.6,
        }}
      />

      {isStage1 ? (
        <>
          {/* Stage 1 (8.0s - 11.6s): Ghost-Blur Words + Geometric Clover Circle */}
          <GhostBlurWordBlock words={STAGE_1_WORDS} top={270} />

          {/* Center Geometric Drafting Circle & Clover */}
          <div
            style={{
              position: "absolute",
              top: "54%",
              left: "50%",
              width: 380,
              height: 380,
              transform: "translate(-50%, -50%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width={380} height={380} viewBox="0 0 100 100">
              {/* Outer Dashed Construction Ring */}
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="rgba(25, 154, 76, 0.06)"
                stroke="#199A4C"
                strokeWidth="0.6"
                strokeDasharray="2.5 2.5"
                style={{
                  transform: `rotate(${auraRotation}deg)`,
                  transformOrigin: "50% 50%",
                }}
              />
              {/* Crosshair Axes */}
              <line
                x1="5"
                y1="50"
                x2="95"
                y2="50"
                stroke="rgba(0,0,0,0.15)"
                strokeWidth="0.4"
                strokeDasharray="1.5 1.5"
              />
              <line
                x1="50"
                y1="5"
                x2="50"
                y2="95"
                stroke="rgba(0,0,0,0.15)"
                strokeWidth="0.4"
                strokeDasharray="1.5 1.5"
              />
              {/* 4 Clover Quadrants Popping In */}
              {cloverLeaves.map((leaf, i) => {
                const s = spring({
                  frame: Math.max(0, frame - leaf.delay),
                  fps,
                  config: { damping: 11, stiffness: 190, mass: 0.6 },
                });
                return (
                  <circle
                    key={i}
                    cx={leaf.cx}
                    cy={leaf.cy}
                    r={13 * s}
                    fill="#199A4C"
                  />
                );
              })}
              <path
                d="M50 58 Q53 74 61 82"
                stroke="#199A4C"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>

          {/* Bottom Timeline Axis with 3 Ticks */}
          <div
            style={{
              position: "absolute",
              bottom: 260,
              left: 120,
              right: 120,
              height: 50,
              display: "flex",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: "100%",
                height: 3,
                backgroundColor: "#2C2C2A",
              }}
            />
            {[0.2, 0.5, 0.8].map((pos, idx) => {
              const tickS = spring({
                frame: Math.max(0, frame - (15 + idx * 25)),
                fps,
                config: { damping: 11, stiffness: 200 },
              });
              return (
                <div
                  key={idx}
                  style={{
                    position: "absolute",
                    left: `${pos * 100}%`,
                    width: 6,
                    height: 38,
                    backgroundColor: "#199A4C",
                    borderRadius: 3,
                    transform: `scaleY(${tickS.toFixed(3)})`,
                  }}
                />
              );
            })}
          </div>
        </>
      ) : (
        <>
          {/* Stage 2 (11.6s - 17.3s): Feature Stack + Pill Progress Bar & Spinner */}
          <GhostBlurWordBlock words={STAGE_2_WORDS} top={250} />

          {/* Pill Progress Bar Assembly */}
          <div
            style={{
              position: "absolute",
              top: "68%",
              left: 110,
              right: 110,
              height: 180,
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
            }}
          >
            {/* Rotating Circular Loading Spinner Above Progress Head */}
            <div
              style={{
                position: "absolute",
                left: `calc(${progressFill.toFixed(1)}% - 28px)`,
                bottom: 84,
                width: 56,
                height: 56,
                transform: `rotate(${(frame * 9) % 360}deg)`,
              }}
            >
              <svg width={56} height={56} viewBox="0 0 50 50">
                <circle
                  cx="25"
                  cy="25"
                  r="18"
                  fill="none"
                  stroke="rgba(0,0,0,0.16)"
                  strokeWidth="4.5"
                />
                <circle
                  cx="25"
                  cy="25"
                  r="18"
                  fill="none"
                  stroke="#222220"
                  strokeWidth="4.5"
                  strokeDasharray="42 90"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Milestone Flag at Right End of Track */}
            <div
              style={{
                position: "absolute",
                right: 14,
                bottom: 50,
                transform: `scaleY(${flagSpring.toFixed(3)})`,
                transformOrigin: "bottom left",
              }}
            >
              <svg width={64} height={96} viewBox="0 0 64 96">
                <line
                  x1="6"
                  y1="6"
                  x2="6"
                  y2="96"
                  stroke="#1E1E1C"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path d="M8 8 L58 24 L8 42 Z" fill="#1E1E1C" />
              </svg>
            </div>

            {/* Pill Track */}
            <div
              style={{
                width: "100%",
                height: 54,
                borderRadius: 999,
                backgroundColor: "#FFFFFF",
                border: "3.5px solid #1E1E1C",
                overflow: "hidden",
                boxShadow: "0 10px 28px rgba(0,0,0,0.06)",
                position: "relative",
              }}
            >
              <div
                style={{
                  width: `${progressFill.toFixed(2)}%`,
                  height: "100%",
                  backgroundColor: "#199A4C",
                  borderRadius: 999,
                }}
              />
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SKILL 4: /static-photo-camera — 12-Second 3-Shot Virtual Camera Choreography
// Applied to Image 1 (reference_imaghe.png: 17.3s - 29.3s, 360 frames)
// and Image 2 (reference_image.png: 29.3s - 41.4s, 363 frames)
// ============================================================================
interface PhotoScene1Props {
  durationFrames: number;
}

const StaticPhotoSceneOne: React.FC<PhotoScene1Props> = ({
  durationFrames,
}) => {
  const frame = useCurrentFrame(); // 0..360 (17.30s..29.30s)

  // 3-Shot Virtual Camera Choreography across 360 frames (12.0s):
  // Shot 1 (Close-Up Right/Upper): frames 0..96 (17.30s..20.50s)
  // Transition 1 (Whip-Pan Left + 1D Horizontal Blur): frames 96..104
  // Shot 2 (Close-Up Left/Mid): frames 104..210 (20.77s..24.30s)
  // Transition 2 (High-Exposure Flash + Rapid Zoom-Out Pullback): frames 210..218
  // Shot 3 (Full Wide Master Shot with Slow Drift): frames 218..360 (24.57s..29.30s)

  const cameraOriginX = interpolate(
    frame,
    [0, 96, 104, 210, 218, durationFrames],
    [60, 62, 38, 36, 50, 50],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    }
  );

  const cameraOriginY = interpolate(
    frame,
    [0, 96, 104, 210, 218, durationFrames],
    [42, 44, 48, 50, 50, 50],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const cameraScale = interpolate(
    frame,
    [0, 96, 97, 104, 210, 211, 218, durationFrames],
    [1.82, 1.92, 1.92, 1.98, 2.06, 2.04, 1.05, 1.00],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 1D Horizontal Motion Blur during Whip-Pan (frames 96..104)
  const whipBlurX = interpolate(frame, [96, 100, 104], [0, 18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // High-Exposure Flash during Pullback (frames 210..218)
  const flashBrightness = interpolate(
    frame,
    [210, 212, 218],
    [1.0, 2.35, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const flashOverlay = interpolate(frame, [210, 212, 218], [0, 0.48, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Parallax foreground cutout boost
  const subjectParallaxScale = interpolate(
    frame,
    [0, 96, 210, 218, durationFrames],
    [1.03, 1.06, 1.05, 1.01, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const subjectParallaxY = interpolate(
    frame,
    [0, 96, 210, 218, durationFrames],
    [0, -14, -10, 0, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#080B11", overflow: "hidden" }}>
      {/* Virtual Camera Wrapper */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          transformOrigin: `${cameraOriginX.toFixed(2)}% ${cameraOriginY.toFixed(
            2
          )}%`,
          transform: `scale(${cameraScale.toFixed(4)})`,
          filter: `blur(${whipBlurX.toFixed(
            1
          )}px 0px) brightness(${flashBrightness.toFixed(2)})`,
        }}
      >
        {/* 1. Rich Editorial Studio Backdrop Behind Cutout Portrait */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 58% 36%, #2A211B 0%, #141110 48%, #07090E 100%)",
          }}
        >
          {/* Blurred ambient studio texture */}
          <Img
            src={staticFile("generated/frames/clean_bg_plate.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.22,
              filter:
                "blur(28px) sepia(45%) hue-rotate(-15deg) brightness(0.45) contrast(1.25)",
              transform: "scale(1.15)",
            }}
          />
          {/* Warm tungsten studio glow */}
          <div
            style={{
              position: "absolute",
              left: "48%",
              top: "30%",
              width: 680,
              height: 680,
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, rgba(245, 166, 91, 0.26) 0%, rgba(245, 166, 91, 0) 70%)",
            }}
          />
        </AbsoluteFill>

        {/* 2. Foreground Cutout Subject (reference_imaghe.png) with Parallax Separation */}
        <div
          style={{
            position: "absolute",
            left: "6%",
            bottom: 40,
            width: "88%",
            height: "84%",
            transformOrigin: "50% 45%",
            transform: `translateY(${subjectParallaxY.toFixed(
              1
            )}px) scale(${subjectParallaxScale.toFixed(4)})`,
            filter:
              "drop-shadow(0 28px 54px rgba(0, 0, 0, 0.88)) drop-shadow(0 0 28px rgba(245, 166, 91, 0.16)) contrast(1.04)",
          }}
        >
          <Img
            src={staticFile("assets/input/reference_imaghe.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              objectPosition: "bottom center",
            }}
          />
        </div>
      </div>

      {/* 3. Cinematic Vignette & Upper-Left Quote Vignette */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(5,7,12,0.82) 0%, rgba(5,7,12,0.32) 35%, rgba(5,7,12,0.12) 70%, rgba(5,7,12,0.88) 100%)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />

      {/* 4. Synchronized English-Only /typography-sequence Callouts */}
      {/* Shot 1 (17.3s - 20.4s, rel frames 2..94): "Gemini TTS / for Audio Generation" */}
      <EditorialCallout
        serifLines={["Gemini", "TTS"]}
        sansBottom="For Audio Generation"
        top={230}
        left={68}
        align="left"
        startFrame={2}
        endFrame={94}
        theme="dark"
        serifSize={84}
      />
      <LeaderLine
        startX={380}
        startY={475}
        endX={620}
        endY={590}
        startFrame={10}
        endFrame={92}
      />

      {/* Shot 2A (20.7s - 22.8s, rel frames 104..166): "Claude / B-Roll Generation" */}
      <EditorialCallout
        sansTop="Claude"
        serifLines={["B-Roll", "Generation"]}
        top={260}
        right={68}
        align="right"
        startFrame={104}
        endFrame={166}
        theme="dark"
        serifSize={78}
      />

      {/* Shot 2B (22.8s - 24.3s, rel frames 167..210): "Business / Website" */}
      <EditorialCallout
        sansTop="Website"
        serifLines={["Business"]}
        top={280}
        right={68}
        align="right"
        startFrame={167}
        endFrame={210}
        theme="dark"
        serifSize={88}
      />

      {/* Shot 3A (24.6s - 27.3s, rel frames 218..300): Wide Master Shot — "API Integration" */}
      <EditorialCallout
        showQuoteMark
        sansTop="Website"
        serifLines={["API", "Integration"]}
        top={150}
        left={68}
        align="left"
        startFrame={218}
        endFrame={300}
        theme="dark"
        serifSize={82}
      />
      <LeaderLine
        startX={440}
        startY={435}
        endX={540}
        endY={620}
        startFrame={226}
        endFrame={298}
      />

      {/* Shot 3B (27.3s - 29.3s, rel frames 301..358): "Claude & Google TTS" */}
      <EditorialCallout
        showQuoteMark
        sansTop="Audio & Video"
        serifLines={["Claude", "Google TTS"]}
        top={150}
        left={68}
        align="left"
        startFrame={301}
        endFrame={358}
        theme="dark"
        serifSize={80}
      />
      <LeaderLine
        startX={430}
        startY={435}
        endX={540}
        endY={620}
        startFrame={308}
        endFrame={356}
      />

      {/* 5. High-Exposure Flash Overlay at Pullback Transition */}
      {flashOverlay > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: flashOverlay,
            mixBlendMode: "overlay",
            pointerEvents: "none",
            zIndex: 30,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// SKILL 4 + SKILL 3: Static Image 2 (reference_image.png: 29.30s - 41.40s)
// 363 frames (12.1s) — 3-Shot Virtual Camera + Editorial Quote Finale
// ============================================================================
const StaticPhotoSceneTwo: React.FC<{ durationFrames: number }> = ({
  durationFrames,
}) => {
  const frame = useCurrentFrame(); // 0..363 (29.30s..41.40s)

  // Shot 1 (Close-Up Right/Upper): frames 0..110 (29.30s..32.97s)
  // Transition 1 (Whip-Pan Left + 1D Blur): frames 110..118
  // Shot 2 (Close-Up Left/Mid): frames 118..224 (33.23s..36.77s)
  // Transition 2 (Flash + Rapid Zoom-Out Pullback): frames 224..232
  // Shot 3 (Wide Master Shot): frames 232..363 (37.03s..41.40s)

  const cameraOriginX = interpolate(
    frame,
    [0, 110, 118, 224, 232, durationFrames],
    [58, 60, 40, 38, 50, 50],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    }
  );

  const cameraOriginY = interpolate(
    frame,
    [0, 110, 118, 224, 232, durationFrames],
    [40, 42, 46, 48, 50, 50],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const cameraScale = interpolate(
    frame,
    [0, 110, 111, 118, 224, 225, 232, durationFrames],
    [1.82, 1.92, 1.92, 1.98, 2.06, 2.02, 1.05, 1.00],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const whipBlurX = interpolate(frame, [110, 114, 118], [0, 18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const flashBrightness = interpolate(
    frame,
    [224, 226, 232],
    [1.0, 2.4, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const flashOverlay = interpolate(frame, [224, 226, 232], [0, 0.5, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Entrance flash from Scene 3 -> Scene 4 (frames 0..6)
  const enterFlash = interpolate(frame, [0, 6], [0.4, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle end fade out on last 10 frames (frames 353..363)
  const endFade = interpolate(
    frame,
    [durationFrames - 10, durationFrames],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const subjectParallaxScale = interpolate(
    frame,
    [0, 110, 224, 232, durationFrames],
    [1.03, 1.06, 1.05, 1.01, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080C", overflow: "hidden" }}>
      {/* Virtual Camera Wrapper */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          transformOrigin: `${cameraOriginX.toFixed(2)}% ${cameraOriginY.toFixed(
            2
          )}%`,
          transform: `scale(${cameraScale.toFixed(4)})`,
          filter: `blur(${whipBlurX.toFixed(
            1
          )}px 0px) brightness(${flashBrightness.toFixed(2)})`,
        }}
      >
        {/* 1. High-Contrast Monochrome Luxury Studio Backdrop */}
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 52% 34%, #282C34 0%, #12151B 50%, #050609 100%)",
          }}
        >
          {/* Subtle architectural louver depth */}
          <AbsoluteFill
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 2px, transparent 2px, transparent 48px)",
            }}
          />
          {/* Cool silver rim glow */}
          <div
            style={{
              position: "absolute",
              left: "52%",
              top: "28%",
              width: 720,
              height: 720,
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 68%)",
            }}
          />
        </AbsoluteFill>

        {/* 2. Foreground Suit Cutout Portrait (reference_image.png) with Parallax */}
        <div
          style={{
            position: "absolute",
            left: "8%",
            bottom: 40,
            width: "84%",
            height: "84%",
            transformOrigin: "50% 40%",
            transform: `scale(${subjectParallaxScale.toFixed(4)})`,
            filter:
              "drop-shadow(0 28px 56px rgba(0, 0, 0, 0.92)) drop-shadow(0 0 26px rgba(255, 255, 255, 0.12)) contrast(1.06)",
          }}
        >
          <Img
            src={staticFile("assets/input/reference_image.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              objectPosition: "bottom center",
            }}
          />
        </div>
      </div>

      {/* 3. Cinematic Vignette */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(4,6,10,0.85) 0%, rgba(4,6,10,0.34) 36%, rgba(4,6,10,0.12) 68%, rgba(4,6,10,0.9) 100%)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      />

      {/* 4. Synchronized English-Only /typography-sequence Callouts */}
      {/* Shot 1 (30.2s - 32.9s, rel frames 27..109): "Developer" */}
      <EditorialCallout
        serifLines={["Developer"]}
        top={240}
        left={68}
        align="left"
        startFrame={27}
        endFrame={109}
        theme="dark"
        serifSize={84}
      />
      <LeaderLine
        startX={390}
        startY={365}
        endX={570}
        endY={520}
        startFrame={33}
        endFrame={107}
      />

      {/* Shot 2A (33.2s - 35.3s, rel frames 118..180): "APIs" */}
      <EditorialCallout
        serifLines={["APIs"]}
        top={280}
        right={72}
        align="right"
        startFrame={118}
        endFrame={180}
        theme="dark"
        serifSize={96}
      />

      {/* Shot 2B (35.3s - 36.8s, rel frames 181..224): "Main" */}
      <EditorialCallout
        serifLines={["Main"]}
        top={280}
        right={72}
        align="right"
        startFrame={181}
        endFrame={224}
        theme="dark"
        serifSize={92}
      />

      {/* Shot 3 (38.5s - 41.4s, rel frames 275..360): Wide Master Shot Finale — "Real Breakdown / Follow" */}
      <EditorialCallout
        showQuoteMark
        serifLines={["Real", "Breakdown"]}
        sansBottom="Follow"
        top={145}
        left={68}
        align="left"
        startFrame={275}
        endFrame={360}
        theme="dark"
        serifSize={84}
      />
      <LeaderLine
        startX={445}
        startY={410}
        endX={545}
        endY={555}
        startFrame={284}
        endFrame={358}
      />

      {/* 5. Flash Overlays & End Fade */}
      {(flashOverlay > 0.01 || enterFlash > 0.01) && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: Math.max(flashOverlay, enterFlash),
            mixBlendMode: "overlay",
            pointerEvents: "none",
            zIndex: 30,
          }}
        />
      )}

      {endFade > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#040508",
            opacity: endFade,
            pointerEvents: "none",
            zIndex: 35,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// MASTER COMPOSITION (41.40s = 1,242 Frames @ 30fps, 1080x1920)
// ============================================================================
export const ReelEditMaster: React.FC = () => {
  useEditorialFonts();

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080C" }}>
      {/* 1. First 8 Seconds (0.00s - 8.00s, Frames 0..240): /speaker-focus-box + /typography-sequence */}
      <Sequence from={0} durationInFrames={240}>
        <OpeningSpeakerFocusScene />
      </Sequence>

      {/* 2. After 8 Seconds (8.00s - 17.30s, Frames 240..519): /cinematic-motion */}
      <Sequence from={240} durationInFrames={279}>
        <CinematicMotionScene />
      </Sequence>

      {/* 3. Static Image 1 (17.30s - 29.30s, Frames 519..879, 12.0s): reference_imaghe.png + /static-photo-camera + /typography-sequence */}
      <Sequence from={519} durationInFrames={360}>
        <StaticPhotoSceneOne durationFrames={360} />
      </Sequence>

      {/* 4. Static Image 2 (29.30s - 41.40s, Frames 879..1242, 12.1s): reference_image.png + /static-photo-camera + /typography-sequence */}
      <Sequence from={879} durationInFrames={363}>
        <StaticPhotoSceneTwo durationFrames={363} />
      </Sequence>

      {/* Uninterrupted Original Audio Track from reference_video.mp4 */}
      <Audio src={staticFile("generated/audio/input_reel_audio.wav")} />
    </AbsoluteFill>
  );
};
