---
name: speaker-focus-box
description: Reusable Remotion/React implementation of speaker framing and focus box effects based on reference reel analysis (duotone cutout window to floating card, white-bordered PiP, and stepped reticle/corner-arrow framing).
---

# Speaker Focus Box & Framing Effects (`speaker-focus-box`)

## 1. Overview & Purpose
This skill provides production-ready Remotion/React components and animation patterns for highlighting, framing, and transitioning video footage of a talking speaker. It isolates attention, creates depth, and transitions seamlessly between raw footage and stylized graphic sequences.

Three distinct variants were extracted from the reference reel:
1. **Variant A: Duotone Face Window to Floating Card** (Emerald/monochrome backdrop, full-color face cutout box, morphing into a floating rounded card).
2. **Variant B: White-Bordered PiP Box** (Zoomed monochrome blurred background with a crisp solid white rectangular frame and top-left header label).
3. **Variant C: Stepped Reticle / Corner-Arrow Box** (Centered small frame with 4 corner inward arrows transitioning into stepped stop-motion scale expansion with 4-dot reticle anchors and side captions).

---

## 2. Visual Breakdown & Exact Specifications

### Variant A: Duotone Face Window to Floating Card (`0.00s - 0.67s`, Frames `0 - 20` @ 30fps)
- **Background Layer**:
  - Full-screen speaker footage duplicated.
  - Filter: `grayscale(100%) sepia(100%) hue-rotate(95deg) saturate(320%) brightness(0.72) blur(3px)`.
  - Overlay: Vertical striped lines (e.g., `repeating-linear-gradient(90deg, rgba(0,0,0,0.2) 0px, rgba(0,0,0,0.2) 12px, transparent 12px, transparent 24px)`).
- **Face Focus Box (Frames 0 - 11)**:
  - Width: `~39%` of canvas, Height: `~15.2%`.
  - Position: Centered over face (`top: 10.5%`, `left: 26%`).
  - Border: `1.5px solid #28B463` (emerald green), `border-radius: 0px` (sharp corners).
  - Content: Undistorted, uncolored full-color video running at the identical timestamp.
- **Card Morph (Frames 11 - 19, ~8 frames / 0.27s)**:
  - The entire frame shrinks with `cubic-bezier(0.16, 1, 0.3, 1)` into a floating card.
  - Card dimensions: `width: 84%`, `height: 24%`, `border-radius: 16px`.
  - Placement: Centered horizontally, `top: 40%`.
  - Canvas background: Warm off-white / cream `#EBEBE6`.
  - Drop shadow: `0 12px 32px rgba(0, 0, 0, 0.08)`.
  - Floating badge: Green clover `#199A4C` pinned to top-right corner.

### Variant B: White-Bordered Picture-in-Picture Box (Frames `404 - 425`, ~0.7s)
- **Background Layer**:
  - Zoomed (`scale(1.2)`), grayscale, heavily blurred (`blur(16px)`), darkened (`brightness(0.4)`).
- **Foreground Box**:
  - `width: 74%`, `aspect-ratio: 16/10`, centered horizontally and vertically.
  - Border: `4px solid #FFFFFF`, `border-radius: 0px`.
  - Header Tag: Left-aligned right above the box edge (`bottom: 6px` relative to box top), font size `~26px`, bold sans-serif, pure white.

### Variant C: Stepped Reticle & Corner-Arrow Box (Frames `448 - 568`, ~4.0s)
- **Phase 1: Inward Arrow Framing (Frames 448 - 504)**:
  - Background: Soft radial gradient `#FFFFFF` (center) to `#E2E2DF` (edges).
  - Video Window: Dead-center square (`12%` canvas width).
  - Corner Elements: 4 diagonal arrows (`45°`) pointing inward toward corners (`↘ ↙ ↗ ↖`), stroke width `2px`, color `#444444`.
- **Phase 2: Discrete Stepped Expansion (Frames 511 - 568)**:
  - The box expands in quantized snaps rather than smooth interpolation: `14% -> 20% -> 28% -> 36%` every `6 frames` (0.2s).
  - Reticle Anchors: 4 solid black square dots (`6px x 6px`, `#111111`) offset `12px` from each corner.
  - Text Reveal: Left side (`"started with a problem"`) and right side (`"he wasn't even trying"`) revealed word-by-word adjacent to the box.

---

## 3. Implementation Patterns (Remotion / React)

### Pattern 1: Duotone Cutout Window (Variant A)
```tsx
import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";

interface DuotoneFaceFocusProps {
  videoSrc: string;
  faceBox: { xPercent: number; yPercent: number; widthPercent: number; heightPercent: number };
}

export const DuotoneFaceFocus: React.FC<DuotoneFaceFocusProps> = ({ videoSrc, faceBox }) => {
  const frame = useCurrentFrame();

  // Morph from full-bleed focus window to floating card (frames 11..19)
  const morphProgress = interpolate(frame, [11, 19], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#EBEBE6", overflow: "hidden" }}>
      {/* 1. Background Duotone Layer */}
      <AbsoluteFill
        style={{
          opacity: 1 - morphProgress,
          filter: "grayscale(100%) sepia(100%) hue-rotate(95deg) saturate(320%) brightness(0.72) blur(3px)",
        }}
      >
        <OffthreadVideo src={staticFile(videoSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {/* Venetian blind stripes */}
        <AbsoluteFill
          style={{
            backgroundImage: "repeating-linear-gradient(90deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 12px, transparent 12px, transparent 24px)",
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>

      {/* 2. Floating Card / Clipped Face Window Layer */}
      <div
        style={{
          position: "absolute",
          left: `${interpolate(morphProgress, [0, 1], [faceBox.xPercent, 8])}%`,
          top: `${interpolate(morphProgress, [0, 1], [faceBox.yPercent, 38])}%`,
          width: `${interpolate(morphProgress, [0, 1], [faceBox.widthPercent, 84])}%`,
          height: `${interpolate(morphProgress, [0, 1], [faceBox.heightPercent, 24])}%`,
          borderRadius: `${interpolate(morphProgress, [0, 1], [0, 16])}px`,
          border: morphProgress < 0.5 ? "1.5px solid #28B463" : "none",
          boxShadow: morphProgress > 0.3 ? "0 12px 32px rgba(0, 0, 0, 0.08)" : "none",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: "1080px",
            height: "1920px",
            left: `${-interpolate(morphProgress, [0, 1], [(faceBox.xPercent / 100) * 1080, 0.08 * 1080])}px`,
            top: `${-interpolate(morphProgress, [0, 1], [(faceBox.yPercent / 100) * 1920, 0.38 * 1920])}px`,
          }}
        >
          <OffthreadVideo src={staticFile(videoSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
```

### Pattern 2: Stepped Reticle Framing (Variant C)
```tsx
import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";

export const SteppedReticleBox: React.FC<{ videoSrc: string }> = ({ videoSrc }) => {
  const frame = useCurrentFrame();

  // Quantized discrete step calculation (every 6 frames)
  const steps = [14, 20, 28, 36];
  const stepIndex = Math.min(steps.length - 1, Math.floor(frame / 6));
  const currentSizePct = steps[stepIndex];

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at center, #FFFFFF 0%, #E6E6E3 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "relative",
          width: `${currentSizePct}%`,
          aspectRatio: "1 / 1",
          overflow: "visible",
        }}
      >
        {/* Video inner container */}
        <div style={{ width: "100%", height: "100%", overflow: "hidden" }}>
          <OffthreadVideo src={staticFile(videoSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>

        {/* 4-corner reticle square dots */}
        {[-14, "auto"].map((topVal, rIndex) =>
          [-14, "auto"].map((leftVal, cIndex) => (
            <div
              key={`${rIndex}-${cIndex}`}
              style={{
                position: "absolute",
                top: topVal,
                bottom: topVal === "auto" ? -14 : "auto",
                left: leftVal,
                right: leftVal === "auto" ? -14 : "auto",
                width: 6,
                height: 6,
                backgroundColor: "#111111",
              }}
            />
          ))
        )}
      </div>
    </AbsoluteFill>
  );
};
```

---

## 4. Animation Timing & Easing Rules
- **Pop / Cutout Entrance**: Immediate or synchronized within 1-2 frames of speech onset.
- **Card Shrink Morph**: Fast snappy ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`) across 6 to 9 frames (0.2s to 0.3s).
- **Stepped Framing**: Use quantized step indexes (`Math.floor(frame / interval)`) instead of linear interpolation to achieve the authentic stop-motion / technical feel.

## 5. Things to Avoid
- Avoid soft, blurry borders on the focus frame; the line must remain razor-sharp (1.5px to 2px crisp).
- Do not desynchronize the video inside the focus box from the background video; both `<OffthreadVideo>` elements must share the identical timeline timestamp.
- Do not use heavy 3D perspective flips for technical cards—keep them flat 2D with subtle clean shadows.
