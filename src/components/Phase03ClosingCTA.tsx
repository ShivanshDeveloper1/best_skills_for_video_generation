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

// ─── TIMING (frames @ 30 fps) ─────────────────────────────────────────────────
// Audio segment: 00:34.06 – 00:39.92 (5.86 seconds = 176 frames)
// Audio start offset: 34.06s * 30fps = 1022 frames
// Part 1 (Crowded queue): frames 0 – 115 (3.83s) "तो अब लंबी लाइनों में लगने और अपना कीमती समय बर्बाद करने की ज़रूरत नहीं।"
// Part 2 (Typography CTA): frames 115 – 176 (2.03s) "आज ही अपनी अपॉइंटमेंट ऑनलाइन बुक कीजिए!"

const TOTAL_FRAMES = 176;
const CTA_START = 115;

const enterEase = Easing.bezier(0.16, 1, 0.3, 1);

// ─── EDITORIAL LEADER LINE (from typography-sequence skill) ───────────────────
interface LeaderLineProps {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  startFrame: number;
  durationFrames?: number;
}

const LeaderLine: React.FC<LeaderLineProps> = ({
  startX,
  startY,
  endX,
  endY,
  startFrame,
  durationFrames = 9,
}) => {
  const frame = useCurrentFrame();

  const progress = interpolate(
    frame,
    [startFrame, startFrame + durationFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: enterEase,
    }
  );

  const length = Math.hypot(endX - startX, endY - startY);

  return (
    <svg
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <line
        x1={startX}
        y1={startY}
        x2={endX}
        y2={endY}
        stroke="rgba(255, 255, 255, 0.85)"
        strokeWidth={1.5}
        strokeDasharray={length}
        strokeDashoffset={length * (1 - progress)}
        style={{ filter: "drop-shadow(0 0 6px rgba(255, 255, 255, 0.7))" }}
      />
      {progress > 0.95 && (
        <circle
          cx={endX}
          cy={endY}
          r={3.5}
          fill="#FFFFFF"
          style={{ filter: "drop-shadow(0 0 8px #FFFFFF)" }}
        />
      )}
    </svg>
  );
};

export const Phase03ClosingCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── Camera choreography on crowded hospital photo ──────────────────────────
  // Slow cinematic pan/zoom: starts close on tired patients in foreground, pushes out slightly
  const photoScale = interpolate(frame, [0, TOTAL_FRAMES], [1.18, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: enterEase,
  });

  const photoPanY = interpolate(frame, [0, TOTAL_FRAMES], [15, -10], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ── Backdrop Dimming during CTA ────────────────────────────────────────────
  const ctaDim = interpolate(frame, [CTA_START - 10, CTA_START + 15], [0, 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: enterEase,
  });

  // ── Part 1 Subtle Overlay Tag ("लंबी लाइनों से छुटकारा") ───────────────────
  const tagSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.7 },
  });
  const tagOpacity = interpolate(
    frame,
    [18, 30, CTA_START - 15, CTA_START - 5],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // ── Part 2 Editorial Typography Animation ──────────────────────────────────
  // Matches audio beat at 00:37.88 ("आज ही अपनी अपॉइंटमेंट ऑनलाइन बुक कीजिए!")
  const ctaSpring = spring({
    frame: Math.max(0, frame - CTA_START),
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.7 },
  });

  const heroSpring = spring({
    frame: Math.max(0, frame - (CTA_START + 8)),
    fps,
    config: { damping: 13, stiffness: 190, mass: 0.65 },
  });

  const subSpring = spring({
    frame: Math.max(0, frame - (CTA_START + 18)),
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });

  // Expanding horizontal divider rule
  const ruleProgress = interpolate(
    frame,
    [CTA_START + 12, CTA_START + 26],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: enterEase,
    }
  );

  return (
    <AbsoluteFill style={{ background: "#05070B", overflow: "hidden" }}>
      {/* ── AUDIO (Synchronized Segment: 34.06s to 39.92s) ────────────────── */}
      <Audio
        src={staticFile("assets/input/main_audio_you_have_to_use.wav")}
        startFrom={1022}
      />

      {/* ── BACKGROUND IMAGE: Crowded Hospital Scene ──────────────────────── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${photoScale}) translateY(${photoPanY}px)`,
          transformOrigin: "35% 65%",
          filter: "contrast(1.08) saturate(1.05)",
        }}
      >
        <Img
          src={staticFile("assets/input/scene01_Image 02.png")}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      {/* ── CINEMATIC VIGNETTE & GRADE ────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `
            radial-gradient(ellipse 70% 60% at 50% 50%, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.55) 100%),
            linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 40%),
            linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 35%)
          `,
          pointerEvents: "none",
        }}
      />

      {/* ── PART 1: Subtle Context Tag (Frames 18 – 105) ───────────────────── */}
      {frame < CTA_START && tagOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 48,
            left: 56,
            display: "flex",
            alignItems: "center",
            gap: 14,
            opacity: tagOpacity,
            transform: `translateY(${interpolate(tagSpring, [0, 1], [15, 0])}px)`,
            zIndex: 30,
          }}
        >
          <div
            style={{
              background: "#E63950",
              color: "#fff",
              fontFamily: "'Inter', sans-serif",
              fontWeight: 900,
              fontSize: 12,
              letterSpacing: "0.15em",
              padding: "6px 14px",
              borderRadius: 4,
              textTransform: "uppercase",
              boxShadow: "0 4px 15px rgba(230, 57, 80, 0.5)",
            }}
          >
            NO MORE WAITING
          </div>
          <div
            style={{
              color: "#FFFFFF",
              fontFamily: "'Inter', sans-serif",
              fontWeight: 700,
              fontSize: 18,
              letterSpacing: "0.04em",
              textShadow: "0 2px 14px rgba(0,0,0,0.9)",
            }}
          >
            लंबी लाइनों से छुटकारा
          </div>
        </div>
      )}

      {/* ── PART 2: CTA DARKENING BACKDROP (Frames 115+) ───────────────────── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(5, 7, 11, 0.8)",
          opacity: ctaDim,
          zIndex: 20,
          pointerEvents: "none",
        }}
      />

      {/* ── PART 2: EDITORIAL TYPOGRAPHY SEQUENCE (Frames 115 – 176) ──────── */}
      {frame >= CTA_START - 5 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            zIndex: 35,
            padding: "0 40px",
          }}
        >
          {/* Localized radial bloom behind text */}
          <div
            style={{
              position: "absolute",
              width: 900,
              height: 480,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(230,57,80,0.18) 0%, rgba(0,0,0,0) 70%)",
              pointerEvents: "none",
            }}
          />

          {/* 1. Connector / Pre-title: "आज ही" (Geometric Sans) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 10,
              opacity: ctaSpring,
              transform: `translateY(${interpolate(ctaSpring, [0, 1], [20, 0])}px)`,
            }}
          >
            <div
              style={{
                width: 28,
                height: 2,
                background: "#E63950",
                boxShadow: "0 0 8px #E63950",
              }}
            />
            <span
              style={{
                fontFamily: "'Inter', 'Poppins', sans-serif",
                fontWeight: 800,
                fontSize: 18,
                letterSpacing: "0.22em",
                color: "#E63950",
                textTransform: "uppercase",
                textShadow: "0 0 16px rgba(230, 57, 80, 0.6)",
              }}
            >
              आज ही • NOW
            </span>
            <div
              style={{
                width: 28,
                height: 2,
                background: "#E63950",
                boxShadow: "0 0 8px #E63950",
              }}
            />
          </div>

          {/* 2. Hero Headline: "ऑनलाइन बुक कीजिए!" */}
          <div
            style={{
              fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
              fontWeight: 900,
              fontSize: 82,
              lineHeight: 1.02,
              color: "#FFFFFF",
              letterSpacing: "-0.04em",
              textTransform: "uppercase",
              textShadow:
                "0 0 24px rgba(255,255,255,0.55), 0 4px 25px rgba(0,0,0,0.95)",
              opacity: heroSpring,
              transform: `scale(${interpolate(heroSpring, [0, 1], [0.9, 1])}) translateY(${interpolate(heroSpring, [0, 1], [15, 0])}px)`,
            }}
          >
            अपॉइंटमेंट ऑनलाइन बुक कीजिए
          </div>

          {/* 3. Thin Animated Divider Rule (from typography-sequence skill) */}
          <div
            style={{
              width: interpolate(ruleProgress, [0, 1], [0, 380]),
              height: 2,
              background:
                "linear-gradient(90deg, transparent, #FFFFFF 30%, #E63950 70%, transparent)",
              margin: "20px 0 18px 0",
              boxShadow: "0 0 12px rgba(255,255,255,0.7)",
            }}
          />

          {/* 4. Subtitle / Hospital Branding */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              opacity: subSpring,
              transform: `translateY(${interpolate(subSpring, [0, 1], [12, 0])}px)`,
            }}
          >
            <span
              style={{
                fontFamily: "'Georgia', 'Playfair Display', serif",
                fontStyle: "italic",
                fontWeight: 700,
                fontSize: 24,
                color: "rgba(255,255,255,0.95)",
                letterSpacing: "0.02em",
                textShadow: "0 2px 12px rgba(0,0,0,0.9)",
              }}
            >
              Saharanpur Charitable Hospital & Research Institute
            </span>
            <span
              style={{
                background: "#22C55E",
                color: "#FFFFFF",
                fontFamily: "'Inter', sans-serif",
                fontWeight: 800,
                fontSize: 12,
                letterSpacing: "0.1em",
                padding: "4px 10px",
                borderRadius: 3,
                textTransform: "uppercase",
                boxShadow: "0 0 12px rgba(34, 197, 94, 0.5)",
              }}
            >
              3 EASY STEPS
            </span>
          </div>
        </div>
      )}

      {/* ── DECORATIVE LEADER LINES (Active during CTA) ────────────────────── */}
      {frame >= CTA_START + 8 && (
        <>
          <LeaderLine
            startX={380}
            startY={460}
            endX={260}
            endY={460}
            startFrame={CTA_START + 8}
            durationFrames={10}
          />
          <LeaderLine
            startX={1540}
            startY={460}
            endX={1660}
            endY={460}
            startFrame={CTA_START + 8}
            durationFrames={10}
          />
        </>
      )}

      {/* ── BOTTOM PROGRESS BAR ───────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          height: 4,
          width: `${(frame / (TOTAL_FRAMES - 1)) * 100}%`,
          background: "linear-gradient(90deg, #E63950 0%, #F59E0B 50%, #22C55E 100%)",
          opacity: 0.9,
          zIndex: 100,
        }}
      />
    </AbsoluteFill>
  );
};
