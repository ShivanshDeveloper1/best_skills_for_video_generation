import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// SadTalker lip-sync clip as background. The clip is muted: the original
// voiceover is the only audio track (added in Composition.tsx).
// Adds very subtle breathing / shoulder sway so the torso is not frozen.
export const LipSyncStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Slow, tiny motion (a few pixels) - natural breathing rhythm ~0.27 Hz
  const breathY = Math.sin(t * 1.7) * 2.2;
  const swayX = Math.sin(t * 0.55 + 0.8) * 1.6;
  const tilt = Math.sin(t * 0.42) * 0.12; // degrees

  return (
    <AbsoluteFill style={{ backgroundColor: "#090d16", overflow: "hidden" }}>
      <OffthreadVideo
        src={staticFile("generated/video/sadtalker_lipsync.mp4")}
        muted
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      <AbsoluteFill
        style={{
          transform: `translate(${swayX.toFixed(2)}px, ${breathY.toFixed(2)}px) rotate(${tilt.toFixed(3)}deg) scale(1.015)`,
          transformOrigin: "50% 80%",
        }}
      >
        <OffthreadVideo
          src={staticFile("generated/video/sadtalker_lipsync.mp4")}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
      {/* Same lower-third vignette as before so the text styling is unchanged */}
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
