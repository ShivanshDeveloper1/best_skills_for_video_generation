---
name: boxes
description: Reusable Remotion/React implementation of 3x3 architectural grid cell-by-cell unblurs, uncropped white-bordered Polaroid floating card zoom-outs, column split wipes, and stark full-screen black/white flash intercuts.
---

# Cinematic Boxes, Polaroid Framing & Stark Flash Cuts (`boxes`)

## 1. Overview & Purpose
This skill solves two major 9:16 vertical video problems:
1. **Awkward / Horizontal Photo Cutoffs**: Instead of cropping wide buildings, railway stations, or landscapes into a tall 9:16 frame, the shot starts full-bleed and smoothly zooms out into an **uncropped white-bordered Polaroid floating card** on a studio radial canvas, gliding gently up and down.
2. **Rhythmic Contrast & Visual Hooks**: Uses a **3x3 architectural grid** with staggered cell unblurs and **stark black/white full-screen flash intercuts** (`#050505` / `#F7F7F5`) with centered editorial typography.

---

## 2. Visual Reference Keyframes (`resources/`)
Inspect these extracted stills before coding to match exact layout, borders, shadows, and typography scale:
- `resources/frame_01_grid_unblur.jpg` — 3x3 grid overlay with blurred background + sharp center-row cell reveal and 3-column text.
- `resources/frame_02_stark_black_flash.jpg` — Instant cut to `#050505` black with 3-column bold editorial text (`Wait. | Stop | First.`).
- `resources/frame_03_polaroid_zoomout.jpg` — Uncropped Polaroid card (`88%` width, `10px` white border, `14px` radius) centered on `#F4F4F0 -> #C8C8C0` radial studio canvas with top/bottom kinetic labels.
- `resources/frame_04_polaroid_split_wipe.jpg` — Right-third column split wipe inside the Polaroid card (`left: 100% -> 66.66%`) with `3px` white divider.
- `resources/frame_05_stark_white_flash.jpg` — Instant black-to-white radial flash cut (`And The Cost Is / Much Lower.`).

---

## 3. Exact Animation Physics & Layout Rules

### A. 3x3 Architectural Grid & Cell-by-Cell Unblur
- **Grid Lines**: `1.5px` lines at `33.33%` and `66.66%` horizontally and vertically (`rgba(255,255,255,0.28)` on dark photos, `rgba(0,0,0,0.08)` on light studio canvas).
- **Base Layer**: Same image scaled `1.14 -> 1.02` with `filter: blur(14px) brightness(0.55)`.
- **Sharp Reveal Layer**: Duplicate sharp image clipped via `clipPath`:
  - Phase 1 (Left cell): `inset(33.33% 66.66% 33.33% 0%)`
  - Phase 2 (Left + Center): `inset(33.33% 33.33% 33.33% 0%)`
  - Phase 3 (Full frame): `inset(0% 0% 0% 0%)`
- **Typography**: 3-column CSS grid (`1fr 1fr 1fr`) locked at `top: 50%`, alternating Sans (`Inter`, `700`) and Serif (`Georgia`/`Playfair Display`, `700`).

### B. Uncropped Polaroid Floating Card Zoom-Out
- **Studio Canvas**: `radial-gradient(circle at 50% 50%, #F4F4F0 0%, #DFDFD8 65%, #C8C8C0 100%)`.
- **Pullback Easing**: `Easing.bezier(0.16, 1, 0.3, 1)` over ~30 frames (`1.0s`).
- **Card Geometry Interpolation (`pullProgress: 0 -> 1`)**:
  - `width`: `100% -> 88%`
  - `height`: `100% -> 34%`
  - `top`: `0% -> 33%`
  - `left`: `0% -> 6%`
  - `border`: `0px -> 10px solid #FFFFFF`
  - `borderRadius`: `0px -> 14px`
  - `boxShadow`: `0 28px 65px rgba(0, 0, 0, 0.24), 0 4px 16px rgba(0, 0, 0, 0.1)`
- **Inner Camera Glide**: `scale` (`1.22 -> 1.02 -> 1.08 -> 1.02`) + `translateY` (`0 -> -18px -> +16px -> 0`) so wide buildings/landmarks stay 100% visible without edge clipping.
- **Optional Split Wipe**: Slide a secondary image in from the right (`left: 100% -> 66.66%`) with `borderLeft: "3px solid #FFFFFF"`.

### C. Stark Black / White Full-Screen Flash Intercuts
- **Duration**: `30 - 45 frames` (`1.0s - 1.5s`). Hard cut (no crossfade).
- **Dark Flash**: `backgroundColor: "#050505"`, white Sans + accent Serif (`#00E096`).
- **White Radial Flash**: Switch halfway from `#050505` to `radial-gradient(circle at 50% 50%, #F7F7F5 0%, #DCDCD4 100%)` for high-impact contrast.

---

## 4. Token-Efficient Reusable Components (Copy-Paste Ready)

To save tokens on future reels, drop these parameterized components into your file and pass props instead of rewriting JSX:

```tsx
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

const SANS_FONT = "'Inter', 'Helvetica Neue', sans-serif";
const SERIF_FONT = "'Georgia', 'Playfair Display', serif";

export const Grid3x3Overlay: React.FC<{ color?: string; opacity?: number }> = ({
  color = "rgba(0, 0, 0, 0.45)",
  opacity = 1,
}) => (
  <AbsoluteFill style={{ pointerEvents: "none", zIndex: 18, opacity }}>
    {["33.33%", "66.66%"].map((pos, i) => (
      <React.Fragment key={i}>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: pos, width: 1.5, backgroundColor: color }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: pos, height: 1.5, backgroundColor: color }} />
      </React.Fragment>
    ))}
  </AbsoluteFill>
);

export const PolaroidCardReveal: React.FC<{
  imageSrc: string;
  splitImageSrc?: string;
  topLabel: string;
  mainTitle: string;
  bottomLeft: string;
  bottomRight: string;
  pullStartFrame?: number;
  splitStartFrame?: number;
}> = ({
  imageSrc,
  splitImageSrc,
  topLabel,
  mainTitle,
  bottomLeft,
  bottomRight,
  pullStartFrame = 12,
  splitStartFrame = 115,
}) => {
  const frame = useCurrentFrame();
  const pull = interpolate(frame, [pullStartFrame, pullStartFrame + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  const innerScale = interpolate(frame, [0, 42, 104, 168], [1.22, 1.02, 1.08, 1.02], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const innerY = interpolate(frame, [0, 42, 84, 129, 168], [0, 0, -18, 16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const splitWipe = interpolate(frame, [splitStartFrame, splitStartFrame + 14], [100, 66.66], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #F4F4F0 0%, #DFDFD8 65%, #C8C8C0 100%)" }}>
      <Grid3x3Overlay color="rgba(0, 0, 0, 0.08)" opacity={pull} />

      {pull > 0.3 && (
        <div style={{ position: "absolute", top: 280, left: 60, right: 60, textAlign: "center", opacity: pull, zIndex: 25 }}>
          <div style={{ fontFamily: SANS_FONT, fontWeight: 600, fontSize: 28, letterSpacing: "0.06em", textTransform: "uppercase", color: "#555550", marginBottom: 10 }}>
            {topLabel}
          </div>
          <div style={{ fontFamily: SERIF_FONT, fontWeight: 700, fontSize: 72, lineHeight: 1.0, color: "#111110" }}>
            {mainTitle}
          </div>
        </div>
      )}

      <div
        style={{
          position: "absolute",
          top: `${interpolate(pull, [0, 1], [0, 33]).toFixed(2)}%`,
          left: `${interpolate(pull, [0, 1], [0, 6]).toFixed(2)}%`,
          width: `${interpolate(pull, [0, 1], [100, 88]).toFixed(2)}%`,
          height: `${interpolate(pull, [0, 1], [100, 34]).toFixed(2)}%`,
          border: `${interpolate(pull, [0, 1], [0, 10]).toFixed(1)}px solid #FFFFFF`,
          borderRadius: `${interpolate(pull, [0, 1], [0, 14]).toFixed(1)}px`,
          boxShadow: pull > 0.1 ? "0 28px 65px rgba(0,0,0,0.24), 0 4px 16px rgba(0,0,0,0.1)" : "none",
          overflow: "hidden",
          zIndex: 20,
        }}
      >
        <div style={{ position: "absolute", inset: 0, transform: `scale(${innerScale.toFixed(4)}) translateY(${innerY.toFixed(1)}px)` }}>
          <Img src={staticFile(imageSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        {splitImageSrc && frame >= splitStartFrame && (
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, left: `${splitWipe.toFixed(2)}%`, borderLeft: "3px solid #FFFFFF", overflow: "hidden" }}>
            <Img src={staticFile(splitImageSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        )}
      </div>

      {pull > 0.5 && (
        <div style={{ position: "absolute", bottom: 340, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: pull, zIndex: 25 }}>
          <span style={{ fontFamily: SANS_FONT, fontWeight: 700, fontSize: 38, color: "#111110" }}>{bottomLeft}</span>
          <div style={{ flex: 1, height: 2, backgroundColor: "rgba(0,0,0,0.2)", margin: "0 28px" }} />
          <span style={{ fontFamily: SERIF_FONT, fontWeight: 700, fontSize: 44, color: "#159957" }}>{bottomRight}</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

export const StarkFlashCut: React.FC<{
  mode: "black-3col" | "black-to-white";
  words: [string, string, string] | [string, string];
  accentColor?: string;
}> = ({ mode, words, accentColor = "#00E096" }) => {
  const frame = useCurrentFrame();

  if (mode === "black-3col") {
    return (
      <AbsoluteFill style={{ backgroundColor: "#050505", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", textAlign: "center", alignItems: "center", padding: "0 40px" }}>
          <span style={{ fontFamily: SANS_FONT, fontWeight: 700, fontSize: 46, color: "#FFFFFF" }}>{words[0]}</span>
          <span style={{ fontFamily: SERIF_FONT, fontWeight: 700, fontSize: 58, color: accentColor, opacity: frame >= 10 ? 1 : 0 }}>{words[1]}</span>
          <span style={{ fontFamily: SANS_FONT, fontWeight: 700, fontSize: 46, color: "#FFFFFF", opacity: frame >= 20 ? 1 : 0 }}>{words[2]}</span>
        </div>
      </AbsoluteFill>
    );
  }

  const isWhite = frame >= 24;
  return (
    <AbsoluteFill
      style={{
        background: isWhite ? "radial-gradient(circle at 50% 50%, #F7F7F5 0%, #DCDCD4 100%)" : "#050505",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ textAlign: "center", padding: "0 60px" }}>
        <div style={{ fontFamily: SANS_FONT, fontWeight: 700, fontSize: 36, color: isWhite ? "#555550" : "rgba(255,255,255,0.75)", marginBottom: 14 }}>
          {words[0]}
        </div>
        <div style={{ fontFamily: SERIF_FONT, fontWeight: 700, fontSize: 82, lineHeight: 1.0, color: isWhite ? "#159957" : "#FFFFFF" }}>
          {words[1]}
        </div>
      </div>
    </AbsoluteFill>
  );
};
```

---

## 5. Anti-Patterns (Avoid These)
- ❌ Never force-crop wide landmark/building photos into full-bleed 9:16 if edges get cut off — use `PolaroidCardReveal`.
- ❌ Never use slow `opacity` crossfades for flash intercuts — use hard cuts (`Sequence`) to `#050505` or `#F7F7F5`.
- ❌ Never write duplicate scene JSX for each card/flash — reuse `PolaroidCardReveal` and `StarkFlashCut`.
