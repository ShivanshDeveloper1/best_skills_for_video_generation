import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import audioData from "../data/audio-envelope.json";

interface EnvelopeFrame {
  f: number;
  t: number;
  v: number;
  z: number;
  m: number;
}

const envelope: EnvelopeFrame[] = audioData.envelope as EnvelopeFrame[];

// Natural blink center frames across the 1655-frame (55.16s) timeline
const BLINK_FRAMES = [
  48, 156, 274, 398, 512, 638, 754, 882, 1004, 1128, 1252, 1378, 1496, 1608,
];

function getBlinkOpacity(frame: number): number {
  for (const center of BLINK_FRAMES) {
    const dist = Math.abs(frame - center);
    if (dist <= 3) {
      if (dist === 0) return 1.0;
      if (dist === 1) return 0.72;
      if (dist === 2) return 0.28;
      return 0.05;  
    }
  }
  return 0;
}

export const TalkingHeadStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const currentEnv = envelope[Math.min(frame, envelope.length - 1)] || { v: 0, z: 0, m: 0 };
  const prevEnv = envelope[Math.max(0, Math.min(frame - 1, envelope.length - 1))] || currentEnv;
  const nextEnv = envelope[Math.min(frame + 1, envelope.length - 1)] || currentEnv;

  // Smooth temporally across 3 frames for fluid lip transition
  const v = prevEnv.v * 0.22 + currentEnv.v * 0.56 + nextEnv.v * 0.22;
  const z = prevEnv.z * 0.25 + currentEnv.z * 0.5 + nextEnv.z * 0.25;

  // Continuous layered viseme weights
  const opacitySlight = interpolate(v, [0.035, 0.14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Round shape activates on high zero-crossing sibilants or rounded mid-energy sounds
  const roundFactor = interpolate(z, [0.17, 0.26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const roundEnergy = interpolate(v, [0.10, 0.24, 0.48, 0.65], [0, 0.9, 0.85, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacityRound = Number((roundFactor * roundEnergy).toFixed(3));

  const opacityMid = interpolate(v, [0.16, 0.34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }) * (1 - opacityRound * 0.55);

  const opacityWide = interpolate(v, [0.40, 0.66], [0, 0.95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const opacityBlink = getBlinkOpacity(frame);

  // Subtle natural breathing + gentle speech-correlated head micro-motion
  // Keeps the camera fixed while preventing a "frozen photograph" feel
  const timeSec = frame / fps;
  const breathY = Math.sin(timeSec * 1.65) * 1.4;
  const speechNodY = v * 1.6;
  const subtleTiltDeg = Math.sin(timeSec * 0.95) * 0.18 + (v > 0.35 ? Math.sin(timeSec * 4.2) * 0.15 : 0);

  // Proportional crop box coordinates for the 460x460 face patch on the 941x1672 canvas
  const patchLeftPct = (240 / 941) * 100;
  const patchTopPct = (420 / 1672) * 100;
  const patchWidthPct = (460 / 941) * 100;
  const patchHeightPct = (460 / 1672) * 100;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090d16", overflow: "hidden" }}>
      {/* Subject container with subtle natural breathing & speech micro-motion */}
      <AbsoluteFill
        style={{
          transform: `translateY(${(breathY + speechNodY).toFixed(2)}px) rotate(${subtleTiltDeg.toFixed(3)}deg) scale(1.006)`,
          transformOrigin: "50% 78%",
        }}
      >
        {/* Base high-resolution portrait (941x1672 scaled to 1080x1920) */}
        <Img
          src={staticFile("assets/input/girl.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Feathered Viseme 1: Slight lip parting */}
        {opacitySlight > 0.01 && (
          <Img
            src={staticFile("generated/frames/mouth_slight.png")}
            style={{
              position: "absolute",
              left: `${patchLeftPct}%`,
              top: `${patchTopPct}%`,
              width: `${patchWidthPct}%`,
              height: `${patchHeightPct}%`,
              opacity: opacitySlight,
              pointerEvents: "none",
            }}
          />
        )}

        {/* Feathered Viseme 2: Mid conversational open mouth */}
        {opacityMid > 0.01 && (
          <Img
            src={staticFile("generated/frames/mouth_mid.png")}
            style={{
              position: "absolute",
              left: `${patchLeftPct}%`,
              top: `${patchTopPct}%`,
              width: `${patchWidthPct}%`,
              height: `${patchHeightPct}%`,
              opacity: opacityMid,
              pointerEvents: "none",
            }}
          />
        )}

        {/* Feathered Viseme 4: Rounded lips ('oo'/'oh'/sibilants) */}
        {opacityRound > 0.01 && (
          <Img
            src={staticFile("generated/frames/mouth_round.png")}
            style={{
              position: "absolute",
              left: `${patchLeftPct}%`,
              top: `${patchTopPct}%`,
              width: `${patchWidthPct}%`,
              height: `${patchHeightPct}%`,
              opacity: opacityRound,
              pointerEvents: "none",
            }}
          />
        )}

        {/* Feathered Viseme 3: Wide vowel opening ('aa'/'ai') */}
        {opacityWide > 0.01 && (
          <Img
            src={staticFile("generated/frames/mouth_wide.png")}
            style={{
              position: "absolute",
              left: `${patchLeftPct}%`,
              top: `${patchTopPct}%`,
              width: `${patchWidthPct}%`,
              height: `${patchHeightPct}%`,
              opacity: opacityWide,
              pointerEvents: "none",
            }}
          />
        )}

        {/* Independent Feathered Eye-Blink Layer */}
        {opacityBlink > 0.01 && (
          <Img
            src={staticFile("generated/frames/eyes_blink.png")}
            style={{
              position: "absolute",
              left: `${patchLeftPct}%`,
              top: `${patchTopPct}%`,
              width: `${patchWidthPct}%`,
              height: `${patchHeightPct}%`,
              opacity: opacityBlink,
              pointerEvents: "none",
            }}
          />
        )}
      </AbsoluteFill>

      {/* Studio Lower-Third Cinematic Gradient Vignette (matches reference video for crisp text contrast) */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 54%, rgba(6,8,15,0.58) 71%, rgba(5,6,12,0.88) 88%, rgba(4,5,10,0.95) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
