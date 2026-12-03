---
name: cinematic-motion
description: Reusable Remotion/React implementation of minimalist motion graphics, word-by-word ghost blur reveals, timeline axis draws, and vertical whip transitions.
---

# Minimalist Motion Graphics & Transitions (`cinematic-motion`)

## 1. Overview & Purpose
This skill captures the clean, editorial, vector-style motion graphics system observed in the reference reel (`0.40s - 12.60s`). It avoids overly dramatic fly-ins and instead leverages **pre-allocated ghost-blur typography**, **synchronized SVG timeline drawings**, and **high-velocity vertical whip transitions with directional blur**.

---

## 2. Visual Breakdown & Exact Specifications

### A. Word-by-Word Ghost-Blur Typography Reveal
- **Concept**: Rather than individual words sliding in from offscreen, the full phrase geometry is laid out in place. Unspoken words exist in a low-opacity, slightly blurred state (`ghost state`).
- **Ghost State**: `color: #BDBDB8` (or `rgba(0,0,0,0.2)`), `filter: blur(4px)`.
- **Active / Spoken State**: `color: #141413`, `filter: blur(0px)`.
- **Emphasis / Highlight Words** (e.g. `"three years"`, `"luck"`, `"money?"`):
  - Scale: `1.5x - 2.0x` baseline font size.
  - Color: `#199A4C` (vibrant emerald green).
  - Weight: Extra Bold (`800` or `900`).
  - Glow: `text-shadow: 0 0 20px rgba(25, 154, 76, 0.25)`.
- **Transition Duration**: 4 to 6 frames (`0.13s - 0.20s`) per word with `cubic-bezier(0.16, 1, 0.3, 1)`.

### B. Timeline Axis & Sequential Tick-Marks (Frames `40 - 95`)
- **Axis Line**:
  - Horizontal line (`height: 2px`, `background: #555555`), draws from center or left-to-right (`scaleX: 0 -> 1`) across 8 frames.
- **Tick Marks**:
  - 3 vertical tick lines (`width: 3px`, `height: 24px`, `background: #199A4C`).
  - Stagger: Each tick pops up (`scaleY: 0 -> 1.1 -> 1.0`) with 4-6 frames stagger between marks, synchronized to spoken counts or milestones.

### C. Vertical Whip-Pan Transition (Frames `96 - 100` and `294 - 298`)
- **Duration**: 4 to 6 frames total (fast snap).
- **Direction**: Vertical upward whip (`translateY: 0% -> -100%`).
- **Motion Blur**: `filter: blur(0px 14px)` during peak velocity (frames 2-4 of the transition).
- **Easing**: `cubic-bezier(0.7, 0, 0.84, 0)` on exit, `cubic-bezier(0.16, 1, 0.3, 1)` on entrance.

### D. Progress Bar & Circular Spinner (Frames `300 - 378`)
- **Track**: Pill-shaped container (`height: 28px`, `border-radius: 999px`, `border: 2px solid #222`, `background: #FFF`).
- **Fill**: `#199A4C` green, animates smoothly up to a stalled state (`~32%`).
- **Spinner**: Rotating SVG loading circle positioned directly above the progress bar head.
- **Milestone Flag**: Vector flagpole popping out of the right end of the track.

---

## 3. Implementation Patterns (Remotion / React)

### Pattern 1: Ghost-Blur Active Word Highlighter
```tsx
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

interface WordItem {
  text: string;
  startFrame: number;
  isEmphasis?: boolean;
}

export const GhostBlurCaption: React.FC<{ words: WordItem[] }> = ({ words }) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        columnGap: 12,
        rowGap: 8,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {words.map((w, idx) => {
        const isActive = frame >= w.startFrame;
        const progress = interpolate(frame, [w.startFrame, w.startFrame + 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const color = w.isEmphasis
          ? "#199A4C"
          : interpolate(progress, [0, 1], ["rgba(0,0,0,0.22)", "#141413"]);

        const blurAmount = interpolate(progress, [0, 1], [4, 0]);
        const scale = w.isEmphasis
          ? interpolate(progress, [0, 1], [1.1, 1.45])
          : 1.0;

        return (
          <span
            key={idx}
            style={{
              display: "inline-block",
              color: typeof color === "string" ? color : undefined,
              filter: `blur(${blurAmount.toFixed(1)}px)`,
              fontWeight: w.isEmphasis ? 800 : 600,
              fontSize: w.isEmphasis ? 64 : 44,
              transform: `scale(${scale})`,
              transformOrigin: "center center",
              transition: "filter 0.1s ease-out",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
```

### Pattern 2: Vertical Whip-Pan Scene Wrapper
```tsx
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

interface WhipSceneProps {
  durationInFrames: number;
  children: React.ReactNode;
}

export const WhipSceneWrapper: React.FC<WhipSceneProps> = ({ durationInFrames, children }) => {
  const frame = useCurrentFrame();

  // Entrance whip (frames 0..5)
  const enterY = interpolate(frame, [0, 5], [100, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const enterBlur = interpolate(frame, [0, 3, 5], [12, 6, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Exit whip (last 5 frames)
  const exitStart = durationInFrames - 5;
  const exitY = interpolate(frame, [exitStart, durationInFrames], [0, -100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitBlur = interpolate(frame, [exitStart, exitStart + 3, durationInFrames], [0, 8, 14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const translateY = frame >= exitStart ? exitY : enterY;
  const blurY = frame >= exitStart ? exitBlur : enterBlur;

  return (
    <AbsoluteFill
      style={{
        transform: `translateY(${translateY}%)`,
        filter: blurY > 0.5 ? `blur(0px ${blurY.toFixed(1)}px)` : undefined,
        overflow: "hidden",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
```

---

## 4. Animation Timing & Easing Rules
- **Ghost Blur Reveals**: Fast 4-5 frame ramp (`0.13s - 0.16s`). Never let text lag behind speech audio.
- **Emphasis Scale**: Overshoot slightly (e.g. `1.52 -> 1.45`) using a spring (`damping: 12, stiffness: 200`).
- **Whip Transitions**: Total duration strictly 4-6 frames. Maintain directional blur along the movement axis only (`blur(0px Ypx)` for vertical, `blur(Xpx 0px)` for horizontal).

## 5. Things to Avoid
- Do not let words fade from completely transparent `opacity: 0` if aiming for the reference look; pre-allocated ghost layout prevents layout jumps and telegraphs the sentence rhythm.
- Avoid slow, floaty scene transitions. Transitions must feel energetic, snappy, and tactile.
