---
name: static-photo-camera
description: Reusable Remotion/React implementation of multi-shot virtual camera choreography on a single high-resolution photograph (close-up on subject A, whip-pan with directional blur, close-up on subject B, and flash zoom-out pullback to wide master shot with parallax separation).
---

# Static Photo Virtual Camera Choreography (`static-photo-camera`)

## 1. Overview & Purpose
This skill provides the exact technique for transforming a **single high-resolution static photograph** into a cinematic, multi-shot 4.3-second narrative scene as seen in the Sam Altman / Reddit CEO sequence (`18.93s - 23.27s`, Frames `568 - 698`).

Instead of a generic slow Ken Burns drift, it choreographs **3 distinct virtual camera setups** connected by **high-velocity whip-pans** and **flash pullbacks**, with subtle **foreground subject cutout parallax** and **localized atmosphere/lighting overlays**.

---

## 2. Visual Breakdown & Exact Specifications

The 130-frame sequence (at 30 fps) is divided into 3 distinct camera shots and 2 transitions:

```
Timeline (30 fps):
Frames 0-24 (0.80s)   : Shot 1 - Close-up Subject A (Right quadrant, Sam Altman)
Frames 24-30 (0.20s)  : Transition 1 - Leftward Whip-Pan with horizontal directional blur
Frames 30-58 (0.93s)  : Shot 2 - Close-up Subject B (Left quadrant, Reddit's CEO)
Frames 58-64 (0.20s)  : Transition 2 - High-exposure Flash + Rapid Zoom-Out Pullback
Frames 64-130 (2.20s) : Shot 3 - Full Wide Master Shot with continuous slow push/recede
```

### Shot 1: Right Close-up (Frames `0 - 24`, `18.93s - 19.73s`)
- **Virtual Framing**: Zoomed in on upper-right subject (`Sam Altman`).
- **Scale**: `2.12 -> 2.18` (subtle continuous push-in).
- **Transform Origin / Focus Anchor**: `x: 82%`, `y: 32%`.
- **Subject Parallax**: Foreground cutout scales at `1.04x` relative to background.
- **Atmosphere Overlay**: Subtle rising warm smoke and glowing flame highlight near cigar (`x: 78%`, `y: 38%`).

### Transition 1: Fast Horizontal Whip-Pan (Frames `24 - 30`, `19.73s - 19.93s`, 6 frames)
- **Camera Pan**: Focus translates from right subject (`82%`) to left subject (`24%`).
- **Easing Curve**: Aggressive ease-out `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Directional Motion Blur**: Peaks at `Frame 27` with `filter: blur(16px 0px)`.

### Shot 2: Left Close-up (Frames `30 - 58`, `19.93s - 20.87s`)
- **Virtual Framing**: Upper-left subject (`Reddit's CEO looking down at cash`).
- **Scale**: `2.25 -> 2.30` (slow dramatic drift).
- **Transform Origin / Focus Anchor**: `x: 24%`, `y: 38%`.

### Transition 2: Flash + Rapid Zoom-Out Pullback (Frames `58 - 64`, `20.87s - 21.10s`, 6 frames)
- **High-Exposure Flash**: Exposure jumps to `brightness(2.4) contrast(1.4)` on `Frame 59`, decaying back to `1.0` by `Frame 63`.
- **Zoom Pullback**: Camera rapidly transitions from `scale(2.30)` to `scale(1.00)` centered at `50% 50%` using `cubic-bezier(0.16, 1, 0.3, 1)`.

### Shot 3: Wide Master Shot (Frames `64 - 130`, `21.10s - 23.27s`)
- **Virtual Framing**: Full table with all subjects and cash bundles visible.
- **Scale**: Gentle slow stabilization from `1.04 -> 1.00`.
- **Backdrop Lighting / Vignette**:
  - Upper-left corner vignette (`radial-gradient(circle at 18% 18%, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 60%)`) ensuring full contrast for the quote typography.

---

## 3. Implementation Patterns (Remotion / React)

### Complete Virtual Camera Component Example
```tsx
import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

interface StaticPhotoCameraProps {
  photoSrc: string;
  cutoutSubjectSrc?: string; // Optional transparent PNG of foreground subject for parallax
}

export const StaticPhotoCamera: React.FC<StaticPhotoCameraProps> = ({
  photoSrc,
  cutoutSubjectSrc,
}) => {
  const frame = useCurrentFrame();

  // -------------------------------------------------------------
  // 1. Virtual Camera Stage Timing & State (Total 130 frames @ 30fps)
  // -------------------------------------------------------------
  // Shot 1: 0..24
  // Whip Transition 1: 24..30
  // Shot 2: 30..58
  // Flash Pullback Transition 2: 58..64
  // Shot 3 (Wide): 64..130

  // Camera Pan (Focus X)
  const cameraPanX = interpolate(
    frame,
    [0, 24, 30, 58, 64, 130],
    [82, 82, 24, 24, 50, 50],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Camera Pan (Focus Y)
  const cameraPanY = interpolate(
    frame,
    [0, 24, 30, 58, 64, 130],
    [32, 33, 38, 39, 50, 50],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Camera Zoom (Scale)
  const cameraScale = interpolate(
    frame,
    [0, 24, 25, 30, 58, 59, 64, 130],
    [2.12, 2.18, 2.18, 2.25, 2.30, 2.28, 1.04, 1.00],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Horizontal Motion Blur during Whip-Pan (frames 24..30)
  const whipBlurX = interpolate(
    frame,
    [24, 27, 30],
    [0, 16, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Exposure Flash during Pullback (frames 58..64)
  const flashBrightness = interpolate(
    frame,
    [58, 59, 63],
    [1.0, 2.4, 1.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const flashOpacity = interpolate(
    frame,
    [58, 59, 64],
    [0, 0.45, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Foreground Subject Parallax Boost (Shot 1)
  const parallaxOffset = interpolate(frame, [0, 24], [0, -8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080E", overflow: "hidden" }}>
      {/* 2. Virtual Camera Rig (Pan & Zoom via transform) */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          transformOrigin: `${cameraPanX.toFixed(2)}% ${cameraPanY.toFixed(2)}%`,
          transform: `scale(${cameraScale.toFixed(4)})`,
          filter: `blur(${whipBlurX.toFixed(1)}px 0px) brightness(${flashBrightness.toFixed(2)})`,
        }}
      >
        {/* Base High-Resolution Photo */}
        <Img
          src={staticFile(photoSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Optional Foreground Cutout Parallax Layer */}
        {cutoutSubjectSrc && frame < 30 && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              transform: `translateY(${parallaxOffset}px) scale(1.02)`,
              transformOrigin: "82% 32%",
              pointerEvents: "none",
            }}
          >
            <Img
              src={staticFile(cutoutSubjectSrc)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        )}
      </div>

      {/* 3. Selective Upper-Left Vignette for Wide Quote Typography (Shot 3) */}
      {frame >= 60 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 18% 18%, rgba(4, 6, 12, 0.72) 0%, rgba(4, 6, 12, 0.28) 45%, rgba(0, 0, 0, 0) 75%)",
            opacity: interpolate(frame, [60, 68], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            pointerEvents: "none",
            zIndex: 10,
          }}
        />
      )}

      {/* 4. Impact Flash Overlay */}
      {flashOpacity > 0.01 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: flashOpacity,
            mixBlendMode: "overlay",
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
```

---

## 4. Animation Timing & Exact Values Cheat Sheet

| Parameter | Shot 1 (Altman Close) | Transition 1 (Whip) | Shot 2 (CEO Close) | Transition 2 (Flash Pullback) | Shot 3 (Wide Master) |
|---|---|---|---|---|---|
| **Frames** | `0 - 24` (0.80s) | `24 - 30` (0.20s) | `30 - 58` (0.93s) | `58 - 64` (0.20s) | `64 - 130` (2.20s) |
| **Origin X / Y** | `82%`, `32%` | `82% -> 24%` | `24%`, `38%` | `24% -> 50%` | `50%`, `50%` |
| **Camera Scale** | `2.12 -> 2.18` | `2.18 -> 2.25` | `2.25 -> 2.30` | `2.28 -> 1.04` | `1.04 -> 1.00` |
| **Motion Blur** | `0px` | `0 -> 16px -> 0` (X only) | `0px` | `0px` | `0px` |
| **Exposure / Flash**| `1.0` | `1.0` | `1.0` | `1.0 -> 2.4 -> 1.0` | `1.0` |
| **Easing** | Linear subtle drift | `cubic-bezier(0.22, 1, 0.36, 1)` | Linear subtle drift | `cubic-bezier(0.16, 1, 0.3, 1)` | Smooth ease-out |

---

## 5. Things to Avoid
- **Never animate `top` / `left` on the image directly**: Animate `transformOrigin` and `transform: scale()` on the camera wrapper. It avoids image shearing and maintains hardware-accelerated GPU composition.
- **Do not apply vertical blur on horizontal whip-pans**: Keep blur strictly one-dimensional (`blur(16px 0px)`). Multi-axis blur destroys the illusion of high-speed lateral camera movement.
- **Avoid holding a frozen scale**: Static photos feel dead when scale is stationary. Always maintain a tiny background drift (`0.03x - 0.05x` zoom difference over 1-2 seconds) during the close-ups.
