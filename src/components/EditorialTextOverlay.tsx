import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CAPTION_PHRASES, CaptionPhrase, CaptionWord } from "../data/captions";

export const EditorialTextOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Find active phrase at current timestamp
  const activePhrase: CaptionPhrase | undefined = CAPTION_PHRASES.find(
    (p) => currentTime >= p.start && currentTime <= p.end
  );

  if (!activePhrase) {
    return null;
  }

  // Smooth exit transition during the last 0.22 seconds of the phrase
  const exitStart = activePhrase.end - 0.22;
  const phraseExitOpacity = interpolate(
    currentTime,
    [exitStart, activePhrase.end],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const phraseExitY = interpolate(
    currentTime,
    [exitStart, activePhrase.end],
    [0, -10],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );
  const phraseExitBlur = interpolate(
    currentTime,
    [exitStart, activePhrase.end],
    [0, 5],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Check if a red highlight word has appeared in the current phrase to trigger subtle red ambient glow
  const hasVisibleRedWord = activePhrase.words.some(
    (w) => w.color === "red" && currentTime >= w.appearAt
  );
  const redGlowOpacity = hasVisibleRedWord ? phraseExitOpacity * 0.85 : 0;

  // Group words into lines based on lineBreakAfter
  const lines: CaptionWord[][] = [];
  let currentLine: CaptionWord[] = [];
  for (const w of activePhrase.words) {
    currentLine.push(w);
    if (w.lineBreakAfter) {
      lines.push(currentLine);
      currentLine = [];
    }
  }
  if (currentLine.length > 0) {
    lines.push(currentLine);
  }

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Subtle Ambient Red Backlight when a red keyword is active */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "74%",
          width: 760,
          height: 280,
          transform: "translate(-50%, -50%)",
          background:
            "radial-gradient(ellipse at center, rgba(255, 42, 42, 0.22) 0%, rgba(220, 38, 38, 0.08) 45%, rgba(0, 0, 0, 0) 75%)",
          opacity: redGlowOpacity,
          transition: "opacity 0.15s ease-out",
          filter: "blur(18px)",
        }}
      />

      {/* Lower-Third Caption Container (well below the face & microphone) */}
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          top: "70.5%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          opacity: phraseExitOpacity,
          transform: `translateY(${phraseExitY.toFixed(2)}px)`,
          filter: phraseExitBlur > 0.2 ? `blur(${phraseExitBlur.toFixed(1)}px)` : "none",
        }}
      >
        {lines.map((lineWords, lineIdx) => (
          <div
            key={lineIdx}
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "baseline",
              justifyContent: "center",
              columnGap: 18,
              rowGap: 6,
            }}
          >
            {lineWords.map((word, wordIdx) => {
              const elapsed = currentTime - word.appearAt;
              if (elapsed < -0.02) {
                return null;
              }

              const wordOpacity = interpolate(elapsed, [0, 0.20], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

              const wordY = interpolate(elapsed, [0, 0.24], [14, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

              const wordScale = interpolate(elapsed, [0, 0.24], [0.93, 1.0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

              const wordBlur = interpolate(elapsed, [0, 0.18], [6, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });

              const isSerifItalic = word.style === "serif-italic";
              const isBoldSans = word.style === "sans-bold";

              let textColor = "#FFFFFF";
              let textShadow = "0 4px 18px rgba(0, 0, 0, 0.92), 0 1px 4px rgba(0, 0, 0, 0.85)";
              if (word.color === "silver") {
                textColor = "#D8E0EB";
              } else if (word.color === "red") {
                textColor = "#FF3838";
                textShadow =
                  "0 0 28px rgba(255, 56, 56, 0.68), 0 4px 16px rgba(0, 0, 0, 0.95)";
              }

              return (
                <span
                  key={`${lineIdx}-${wordIdx}-${word.text}`}
                  style={{
                    display: "inline-block",
                    opacity: wordOpacity,
                    transform: `translateY(${wordY.toFixed(2)}px) scale(${wordScale.toFixed(3)})`,
                    filter: wordBlur > 0.2 ? `blur(${wordBlur.toFixed(1)}px)` : "none",
                    fontFamily: isSerifItalic
                      ? 'Georgia, "Playfair Display", "Times New Roman", serif'
                      : '"Inter", "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
                    fontStyle: isSerifItalic ? "italic" : "normal",
                    fontWeight: isBoldSans ? 800 : isSerifItalic ? 600 : 500,
                    fontSize: isBoldSans ? 66 : isSerifItalic ? 68 : 58,
                    letterSpacing: isSerifItalic ? "-0.01em" : "-0.025em",
                    lineHeight: 1.15,
                    color: textColor,
                    textShadow,
                  }}
                >
                  {word.text}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
