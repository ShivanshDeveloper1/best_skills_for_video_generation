import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";

// ─── AUDIO SEGMENT TIMINGS (frames @ 30 fps, relative to Phase 02 comp) ───────
// Seg 06: 00:13.50–00:17.34 → frames   0–115 (3.84s) "सहारनपुर चैरिटेबल हॉस्पिटल की वेबसाइट पर जाइए"
// Seg 07: 00:17.34–00:19.16 → frames 115–171 (1.82s) "और Book Appointment पर क्लिक कीजिए"
// Seg 08: 00:19.16–00:21.26 → frames 171–233 (2.10s) "फिर अपने पसंदीदा डॉक्टर को चुनिए"
// Seg 09: 00:21.26–00:25.08 → frames 233–348 (3.82s) "अब अपनी सुविधानुसार तारीख और उपलब्ध टाइम स्लॉट चुनिए"
// Seg 10: 00:25.08–00:27.46 → frames 348–413 (2.38s) "साथ ही, कंसल्टेशन फीस भी देख लीजिए"
// Seg 11: 00:27.46–00:29.64 → frames 413–475 (2.18s) "अब अपना नाम और मोबाइल नंबर डालिए"
// Seg 12: 00:29.64–00:31.30 → frames 475–537 (1.66s) "और Book Appointment पर क्लिक कीजिए"
// Seg 13: 00:31.30–00:33.46 → frames 537–599 (2.16s) "बस, आपकी अपॉइंटमेंट बुक हो जाएगी!"

const SEG = {
  s06: 0,
  s07: 115,
  s08: 171,
  s09: 233,
  s10: 348,
  s11: 413,
  s12: 475,
  s13: 537,
  end: 599,
};

const REC = { w: 1904, h: 908, canvasW: 1920, canvasH: 1080 };
const barH = (REC.canvasH - REC.h) / 2; // 86px top & bottom black bars

const enterEase = Easing.bezier(0.16, 1, 0.3, 1);
const exitEase = Easing.bezier(0.4, 0, 1, 1);

function fadeInOut(
  frame: number,
  inStart: number,
  inDur: number,
  outStart: number,
  outDur: number
): number {
  const fi = interpolate(frame, [inStart, inStart + inDur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: enterEase,
  });
  const fo = interpolate(frame, [outStart, outStart + outDur], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: exitEase,
  });
  return Math.min(fi, fo);
}

// ─── STEP BADGE ───────────────────────────────────────────────────────────────
interface StepBadgeProps {
  step: string;
  label: string;
  opacity: number;
}

const StepBadge: React.FC<StepBadgeProps> = ({ step, label, opacity }) => (
  <div
    style={{
      position: "absolute",
      top: 32,
      left: 40,
      display: "flex",
      alignItems: "center",
      gap: 12,
      opacity,
      zIndex: 100,
    }}
  >
    <div
      style={{
        background: "#E63950",
        color: "#fff",
        fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
        fontWeight: 900,
        fontSize: 13,
        letterSpacing: "0.14em",
        padding: "6px 14px",
        borderRadius: 4,
        textTransform: "uppercase",
        boxShadow: "0 4px 15px rgba(230, 57, 80, 0.45)",
      }}
    >
      {step}
    </div>
    <div
      style={{
        color: "#fff",
        fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
        fontWeight: 700,
        fontSize: 16,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        textShadow: "0 2px 12px rgba(0,0,0,0.9)",
      }}
    >
      {label}
    </div>
  </div>
);

// ─── CALLOUT PILL ─────────────────────────────────────────────────────────────
interface CalloutPillProps {
  text: string;
  top?: number | string;
  bottom?: number | string;
  left?: number | string;
  right?: number | string;
  opacity: number;
  color?: string;
  icon?: string;
}

const CalloutPill: React.FC<CalloutPillProps> = ({
  text,
  top,
  bottom,
  left,
  right,
  opacity,
  color = "#E63950",
  icon,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      bottom,
      left,
      right,
      opacity,
      background: color,
      color: "#fff",
      fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
      fontWeight: 800,
      fontSize: 15,
      letterSpacing: "0.05em",
      padding: "8px 18px",
      borderRadius: 6,
      boxShadow: "0 6px 25px rgba(0,0,0,0.7)",
      whiteSpace: "nowrap",
      pointerEvents: "none",
      zIndex: 100,
      display: "flex",
      alignItems: "center",
      gap: 8,
    }}
  >
    {icon && <span>{icon}</span>}
    <span>{text}</span>
  </div>
);

// ─── SUCCESS OVERLAY (Seg 13) ─────────────────────────────────────────────────
const SuccessOverlay: React.FC<{ frame: number; startFrame: number }> = ({
  frame,
  startFrame,
}) => {
  const f = frame - startFrame;
  const opacity = interpolate(f, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: enterEase,
  });

  const ringScale = interpolate(f % 45, [0, 45], [1, 1.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: enterEase,
  });
  const ringOpacity = interpolate(f % 45, [0, 45], [0.75, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const heroScale = interpolate(f, [0, 20], [0.85, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: enterEase,
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 90,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.68)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 170,
          height: 170,
          borderRadius: "50%",
          border: "4px solid #22C55E",
          transform: `scale(${ringScale})`,
          opacity: ringOpacity,
        }}
      />
      <div
        style={{
          position: "relative",
          textAlign: "center",
          transform: `scale(${heroScale})`,
          fontFamily: "'Inter', 'Helvetica Neue', sans-serif",
        }}
      >
        <div
          style={{
            width: 76,
            height: 76,
            borderRadius: "50%",
            background: "#22C55E",
            margin: "0 auto 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 30px rgba(34, 197, 94, 0.6)",
          }}
        >
          <svg width="40" height="40" viewBox="0 0 36 36" fill="none">
            <polyline
              points="8,18 15,25 28,11"
              stroke="white"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div
          style={{
            color: "#E63950",
            fontWeight: 800,
            fontSize: 14,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          STEP 03 — CONFIRMED
        </div>
        <div
          style={{
            color: "#FFFFFF",
            fontWeight: 900,
            fontSize: 76,
            letterSpacing: "-0.045em",
            lineHeight: 0.95,
            textTransform: "uppercase",
            textShadow: "0 4px 40px rgba(0,0,0,0.9)",
          }}
        >
          BOOKED!
        </div>
        <div
          style={{
            color: "rgba(255,255,255,0.85)",
            fontWeight: 500,
            fontSize: 18,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            marginTop: 10,
          }}
        >
          अपॉइंटमेंट सफलतापूर्वक बुक हो गई
        </div>
      </div>
    </div>
  );
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export const Phase02AppointmentBooking: React.FC = () => {
  const frame = useCurrentFrame();

  // ── Smooth Camera Pan & Zoom targeted at the exact active area ──────────────
  let curScale = 1.0;
  let originX = 0.5;
  let originY = 0.5;

  if (frame < SEG.s07) {
    // Seg 06 (0–115): Website portal overview
    curScale = interpolate(frame, [0, 115], [1.0, 1.05], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: enterEase,
    });
    originX = 0.5;
    originY = 0.35;
  } else if (frame < SEG.s08) {
    // Seg 07 (115–171): Focus on Filter / Booking section
    curScale = interpolate(frame, [SEG.s07, SEG.s07 + 25], [1.05, 1.3], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: enterEase,
    });
    originX = 0.35;
    originY = 0.25;
  } else if (frame < SEG.s09) {
    // Seg 08 (171–233): Focus right on Doctor Card (Dr. Javeria Fatimah)
    curScale = interpolate(frame, [SEG.s08, SEG.s08 + 20], [1.3, 1.4], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: enterEase,
    });
    originX = 0.32;
    originY = 0.45;
  } else if (frame < SEG.s10) {
    // Seg 09 (233–348): Focus on Date Picker and Time Slot Selection
    curScale = interpolate(frame, [SEG.s09, SEG.s09 + 25], [1.4, 1.32], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: enterEase,
    });
    originX = 0.28;
    originY = 0.48;
  } else if (frame < SEG.s11) {
    // Seg 10 (348–413): Focus right on OPD Fee "₹100"
    curScale = interpolate(frame, [SEG.s10, SEG.s10 + 20], [1.32, 1.5], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: enterEase,
    });
    originX = 0.76;
    originY = 0.4;
  } else if (frame < SEG.s12) {
    // Seg 11 (413–475): Focus on Patient Form (Name & Mobile)
    curScale = interpolate(frame, [SEG.s11, SEG.s11 + 20], [1.5, 1.42], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: enterEase,
    });
    originX = 0.74;
    originY = 0.5;
  } else if (frame < SEG.s13) {
    // Seg 12 (475–537): Focus on Confirm Button
    curScale = interpolate(frame, [SEG.s12, SEG.s12 + 20], [1.42, 1.48], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: enterEase,
    });
    originX = 0.74;
    originY = 0.65;
  } else {
    // Seg 13 (537–599): Smooth pullback to reveal Booking Confirmation
    curScale = interpolate(frame, [SEG.s13, SEG.s13 + 30], [1.48, 1.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    });
    originX = 0.5;
    originY = 0.5;
  }

  // ── Highlight Opacities Synced to Segments ──────────────────────────────────
  const op07 = fadeInOut(frame, SEG.s07, 10, SEG.s08 - 8, 8);
  const op08 = fadeInOut(frame, SEG.s08, 10, SEG.s09 - 8, 8);
  const op09Date = fadeInOut(frame, SEG.s09, 10, SEG.s09 + 55, 8);
  const op09Slot = fadeInOut(frame, SEG.s09 + 50, 10, SEG.s10 - 8, 8);
  const op10 = fadeInOut(frame, SEG.s10, 10, SEG.s11 - 8, 8);
  const op11 = fadeInOut(frame, SEG.s11, 10, SEG.s12 - 8, 8);
  const op12 = fadeInOut(frame, SEG.s12, 10, SEG.s13 - 8, 8);

  // ── Step Badges ─────────────────────────────────────────────────────────────
  const badgeS1 = fadeInOut(frame, SEG.s06, 12, SEG.s08 - 8, 8);
  const badgeS2 = fadeInOut(frame, SEG.s08, 12, SEG.s11 - 8, 8);
  const badgeS3 = fadeInOut(frame, SEG.s11, 12, SEG.s13 - 8, 8);

  const vigOpacity = interpolate(frame, [0, 30], [0, 0.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ background: "#05070B" }}>
      {/* ── AUDIO ─────────────────────────────────────────────────────────── */}
      <Audio
        src={staticFile("assets/input/main_audio_you_have_to_use.wav")}
        startFrom={405}
      />

      {/* ── ZOOM LAYER WITH ACCURATELY TIME-REMAPPED RECORDING ────────────── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${curScale})`,
          transformOrigin: `${originX * 100}% ${originY * 100}%`,
        }}
      >
        <AbsoluteFill
          style={{
            top: barH,
            height: REC.h,
            left: (REC.canvasW - REC.w) / 2,
            width: REC.w,
            position: "absolute",
          }}
        >
          {/* SEGMENT 06 (0–115): Portal Overview (slow drift) */}
          <Sequence from={SEG.s06} durationInFrames={SEG.s07 - SEG.s06}>
            <OffthreadVideo
              src={staticFile("assets/input/useThisevdeo.mp4")}
              startFrom={0}
              playbackRate={0.15}
              style={{ width: "100%", height: "100%", objectFit: "fill" }}
              muted
            />
          </Sequence>

          {/* SEGMENT 07 (115–171): "Book Appointment पर क्लिक कीजिए" */}
          <Sequence from={SEG.s07} durationInFrames={SEG.s08 - SEG.s07}>
            <OffthreadVideo
              src={staticFile("assets/input/useThisevdeo.mp4")}
              startFrom={0}
              playbackRate={0.4}
              style={{ width: "100%", height: "100%", objectFit: "fill" }}
              muted
            />
          </Sequence>

          {/* SEGMENT 08 (171–233): "फिर अपने पसंदीदा डॉक्टर को चुनिए" (clicks Dr. Javeria) */}
          <Sequence from={SEG.s08} durationInFrames={SEG.s09 - SEG.s08}>
            <OffthreadVideo
              src={staticFile("assets/input/useThisevdeo.mp4")}
              startFrom={20}
              playbackRate={0.4}
              style={{ width: "100%", height: "100%", objectFit: "fill" }}
              muted
            />
          </Sequence>

          {/* SEGMENT 09 (233–348): "अब अपनी सुविधानुसार तारीख और उपलब्ध टाइम स्लॉट चुनिए" */}
          <Sequence from={SEG.s09} durationInFrames={SEG.s10 - SEG.s09}>
            <OffthreadVideo
              src={staticFile("assets/input/useThisevdeo.mp4")}
              startFrom={60}
              playbackRate={0.9}
              style={{ width: "100%", height: "100%", objectFit: "fill" }}
              muted
            />
          </Sequence>

          {/* SEGMENT 10 (348–413): "साथ ही, कंसल्टेशन फीस भी देख लीजिए" */}
          <Sequence from={SEG.s10} durationInFrames={SEG.s11 - SEG.s10}>
            <OffthreadVideo
              src={staticFile("assets/input/useThisevdeo.mp4")}
              startFrom={175}
              playbackRate={0.1}
              style={{ width: "100%", height: "100%", objectFit: "fill" }}
              muted
            />
          </Sequence>

          {/* SEGMENT 11 (413–475): "अब अपना नाम और मोबाइल नंबर डालिए" (fast typing) */}
          <Sequence from={SEG.s11} durationInFrames={SEG.s12 - SEG.s11}>
            <OffthreadVideo
              src={staticFile("assets/input/useThisevdeo.mp4")}
              startFrom={190}
              playbackRate={3.8}
              style={{ width: "100%", height: "100%", objectFit: "fill" }}
              muted
            />
          </Sequence>

          {/* SEGMENT 12 (475–537): "और Book Appointment पर क्लिक कीजिए" (clicks Confirm) */}
          <Sequence from={SEG.s12} durationInFrames={SEG.s13 - SEG.s12}>
            <OffthreadVideo
              src={staticFile("assets/input/useThisevdeo.mp4")}
              startFrom={465}
              playbackRate={0.9}
              style={{ width: "100%", height: "100%", objectFit: "fill" }}
              muted
            />
          </Sequence>

          {/* SEGMENT 13 (537–599): "बस, आपकी अपॉइंटमेंट बुक हो जाएगी!" (Confirmed) */}
          <Sequence from={SEG.s13} durationInFrames={SEG.end - SEG.s13}>
            <OffthreadVideo
              src={staticFile("assets/input/useThisevdeo.mp4")}
              startFrom={525}
              playbackRate={0.95}
              style={{ width: "100%", height: "100%", objectFit: "fill" }}
              muted
            />
          </Sequence>
        </AbsoluteFill>

        {/* ── CINEMATIC VIGNETTE ────────────────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `
              linear-gradient(to right, rgba(0,0,0,${vigOpacity * 0.7}) 0%, transparent 15%, transparent 85%, rgba(0,0,0,${vigOpacity * 0.7}) 100%),
              linear-gradient(to bottom, rgba(0,0,0,${vigOpacity}) 0%, transparent 12%, transparent 88%, rgba(0,0,0,${vigOpacity}) 100%)
            `,
            pointerEvents: "none",
          }}
        />
      </div>

      {/* ── CALLOUT PILLS SYNCED OVERLAYS (Screen Space - Perfectly Anchored) ─ */}
      {op07 > 0.05 && (
        <CalloutPill
          text="BOOK APPOINTMENT"
          top={100}
          left={40}
          opacity={op07}
          color="#E63950"
          icon="👉"
        />
      )}

      {op08 > 0.05 && (
        <CalloutPill
          text="पसंदीदा डॉक्टर चुनें"
          top={100}
          left={40}
          opacity={op08}
          color="#2563EB"
          icon="🩺"
        />
      )}

      {op09Date > 0.05 && (
        <CalloutPill
          text="सुविधानुसार तारीख चुनें"
          top={100}
          left={40}
          opacity={op09Date}
          color="#D97706"
          icon="📅"
        />
      )}

      {op09Slot > 0.05 && (
        <CalloutPill
          text="उपलब्ध टाइम स्लॉट चुनें"
          top={100}
          left={40}
          opacity={op09Slot}
          color="#059669"
          icon="⏰"
        />
      )}

      {op10 > 0.05 && (
        <CalloutPill
          text="कंसल्टेशन फीस: मात्र ₹100"
          top={100}
          right={40}
          opacity={op10}
          color="#7C3AED"
          icon="💳"
        />
      )}

      {op11 > 0.05 && (
        <CalloutPill
          text="नाम और मोबाइल नंबर दर्ज करें"
          top={100}
          right={40}
          opacity={op11}
          color="#E63950"
          icon="✍️"
        />
      )}

      {op12 > 0.05 && (
        <CalloutPill
          text="Book Appointment पर क्लिक करें"
          bottom={80}
          right={40}
          opacity={op12}
          color="#E63950"
          icon="✅"
        />
      )}

      {/* ── PERSISTENT STEP BADGES (Top-Left) ─────────────────────────────── */}
      <StepBadge step="STEP 01" label="वेबसाइट पर जाइए" opacity={badgeS1} />
      <StepBadge step="STEP 02" label="डॉक्टर और स्लॉट चुनें" opacity={badgeS2} />
      <StepBadge step="STEP 03" label="विवरण भरें और कन्फर्म करें" opacity={badgeS3} />

      {/* ── SUCCESS OVERLAY (Seg 13) ──────────────────────────────────────── */}
      {frame >= SEG.s13 && (
        <SuccessOverlay frame={frame} startFrame={SEG.s13} />
      )}

      {/* ── BOTTOM PROGRESS BAR ───────────────────────────────────────────── */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          height: 4,
          width: `${(frame / (SEG.end - 1)) * 100}%`,
          background: "linear-gradient(90deg, #E63950 0%, #F59E0B 50%, #10B981 100%)",
          opacity: 0.9,
          zIndex: 100,
        }}
      />
    </AbsoluteFill>
  );
};
