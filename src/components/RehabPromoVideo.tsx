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

export interface HeadlineLine {
  text: string;
  color: "white" | "red";
  fontSize: number;
  fontWeight?: 600 | 700;
  letterSpacing?: string;
  pillHighlight?: boolean;
}

interface CutoutSceneProps {
  bgSrc: string;
  cutoutSrc: string;
  lines: HeadlineLine[];
  frameTopOffset?: number;
  popOriginX?: string;
  popOriginY?: string;
  popScaleTarget?: number;
  popTranslateY?: number;
  headlineTop?: number;
  lineGap?: number;
  sceneIndex: number;
}

const FONT_FAMILY = "'PoppinsCustom', 'Segoe UI', sans-serif";

let fontsLoaded = false;

const useCustomFonts = () => {
  const [handle] = useState(() => delayRender("Loading custom typography fonts"));

  useEffect(() => {
    if (fontsLoaded) {
      continueRender(handle);
      return;
    }

    const loadFonts = async () => {
      try {
        const regular = new FontFace(
          "PoppinsCustom",
          `url(${staticFile("fonts/Poppins-Regular.ttf")})`,
          { weight: "400", style: "normal" }
        );
        const semiBold = new FontFace(
          "PoppinsCustom",
          `url(${staticFile("fonts/Poppins-SemiBold.ttf")})`,
          { weight: "600", style: "normal" }
        );
        const bold = new FontFace(
          "PoppinsCustom",
          `url(${staticFile("fonts/Poppins-Bold.ttf")})`,
          { weight: "700", style: "normal" }
        );

        const loaded = await Promise.all([
          regular.load(),
          semiBold.load(),
          bold.load(),
        ]);

        loaded.forEach((font) => document.fonts.add(font));
        fontsLoaded = true;
        continueRender(handle);
      } catch (err) {
        console.warn("Font loading fallback:", err);
        continueRender(handle);
      }
    };

    loadFonts();
  }, [handle]);
};

interface AnimatedHeadlineProps {
  lines: HeadlineLine[];
  top: number;
  lineGap: number;
  sceneDuration: number;
  enterStartFrame?: number;
  exitStartFrame?: number;
}

const AnimatedHeadline: React.FC<AnimatedHeadlineProps> = ({
  lines,
  top,
  lineGap,
  sceneDuration,
  enterStartFrame = 3,
  exitStartFrame = 47,
}) => {
  const frame = useCurrentFrame();

  // Subtle continuous floating motion during the hold phase
  const floatY = interpolate(frame, [enterStartFrame, sceneDuration], [2, -5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Top decorative accent line entrance & exit
  const accentEnter = interpolate(
    frame,
    [enterStartFrame, enterStartFrame + 14],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    }
  );

  const accentExit = interpolate(
    frame,
    [exitStartFrame, exitStartFrame + 9],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.7, 0, 0.84, 0),
    }
  );

  const accentProgress = accentEnter * accentExit;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 44,
        right: 44,
        zIndex: 25,
        transform: `translateY(${floatY.toFixed(2)}px)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        pointerEvents: "none",
      }}
    >
      {/* Sleek glowing top editorial accent bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          marginBottom: 16,
          opacity: accentProgress,
          transform: `scaleX(${accentProgress.toFixed(3)})`,
        }}
      >
        <div
          style={{
            width: 68,
            height: 5,
            borderRadius: 999,
            background:
              "linear-gradient(90deg, rgba(255,75,92,0.2) 0%, #FF3B50 50%, rgba(255,75,92,0.2) 100%)",
            boxShadow: "0 0 18px rgba(255, 59, 80, 0.75)",
          }}
        />
      </div>

      {/* Staggered Headline Lines */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: lineGap,
          width: "100%",
        }}
      >
        {lines.map((line, index) => {
          const lineStagger = index * 5;
          const lineEnterStart = enterStartFrame + lineStagger;
          const lineEnterEnd = lineEnterStart + 14;

          const lineExitStart = exitStartFrame + index * 2;
          const lineExitEnd = lineExitStart + 10;

          // Smooth cubic-bezier entrance (0 -> 1)
          const enterT = interpolate(
            frame,
            [lineEnterStart, lineEnterEnd],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }
          );

          // Smooth cubic-bezier exit (0 -> 1)
          const exitT = interpolate(
            frame,
            [lineExitStart, lineExitEnd],
            [0, 1],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.bezier(0.65, 0, 0.85, 0),
            }
          );

          const opacity =
            interpolate(enterT, [0, 0.45, 1], [0, 0.85, 1]) * (1 - exitT);

          const translateY =
            interpolate(enterT, [0, 1], [34, 0]) +
            interpolate(exitT, [0, 1], [0, -22]);

          const scale =
            interpolate(enterT, [0, 1], [0.92, 1.0]) *
            interpolate(exitT, [0, 1], [1.0, 0.96]);

          const blurPx =
            interpolate(enterT, [0, 1], [8, 0]) +
            interpolate(exitT, [0, 1], [0, 6]);

          const isRed = line.color === "red";

          // Subtle animated sheen across the red highlight badge
          const sheenX = interpolate(
            frame,
            [lineEnterStart + 4, lineEnterStart + 28],
            [-120, 220],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            }
          );

          return (
            <div
              key={index}
              style={{
                opacity,
                transform: `translateY(${translateY.toFixed(
                  2
                )}px) scale(${scale.toFixed(4)})`,
                filter:
                  blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              {isRed ? (
                <div
                  style={{
                    position: "relative",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: line.pillHighlight ? "6px 26px 8px 26px" : "2px 14px",
                    borderRadius: 16,
                    background: line.pillHighlight
                      ? "linear-gradient(135deg, rgba(255, 45, 68, 0.22) 0%, rgba(185, 18, 42, 0.14) 100%)"
                      : "transparent",
                    border: line.pillHighlight
                      ? "1.5px solid rgba(255, 82, 102, 0.38)"
                      : "none",
                    boxShadow: line.pillHighlight
                      ? "0 14px 34px rgba(0, 0, 0, 0.55), 0 0 28px rgba(255, 45, 68, 0.18)"
                      : "none",
                    overflow: "hidden",
                  }}
                >
                  {/* Subtle light sweep across the pill */}
                  {line.pillHighlight && (
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        bottom: 0,
                        left: `${sheenX}%`,
                        width: "45%",
                        background:
                          "linear-gradient(105deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.18) 50%, rgba(255,255,255,0) 100%)",
                        transform: "skewX(-20deg)",
                        pointerEvents: "none",
                      }}
                    />
                  )}
                  <span
                    style={{
                      fontFamily: FONT_FAMILY,
                      fontWeight: line.fontWeight ?? 700,
                      fontSize: line.fontSize,
                      lineHeight: 1.08,
                      letterSpacing: line.letterSpacing ?? "0.025em",
                      wordSpacing: "0.08em",
                      color: "#FF3B52",
                      backgroundImage:
                        "linear-gradient(180deg, #FF6B7B 0%, #FF334B 55%, #F01E38 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      filter:
                        "drop-shadow(0px 4px 10px rgba(0, 0, 0, 0.92)) drop-shadow(0px 10px 24px rgba(0, 0, 0, 0.72))",
                      display: "inline-block",
                    }}
                  >
                    {line.text}
                  </span>
                </div>
              ) : (
                <span
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: line.fontWeight ?? 700,
                    fontSize: line.fontSize,
                    lineHeight: 1.08,
                    letterSpacing: line.letterSpacing ?? "0.025em",
                    wordSpacing: "0.08em",
                    color: "#FFFFFF",
                    backgroundImage:
                      "linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 70%, #CBD5E1 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    filter:
                      "drop-shadow(0px 4px 10px rgba(0, 0, 0, 0.92)) drop-shadow(0px 12px 28px rgba(0, 0, 0, 0.78))",
                    display: "inline-block",
                  }}
                >
                  {line.text}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CutoutPopScene: React.FC<CutoutSceneProps> = ({
  bgSrc,
  cutoutSrc,
  lines,
  frameTopOffset = 285,
  popOriginX = "50%",
  popOriginY = "60%",
  popScaleTarget = 1.13,
  popTranslateY = -26,
  headlineTop = 115,
  lineGap = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene entrance whip-zoom (frames 0..6)
  const enterProgress = interpolate(frame, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Scene exit push (frames 54..60)
  const exitProgress = interpolate(frame, [54, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  // Pop-out trigger at frame 5 (0.17s, synced with bass impact at +0.18s)
  const popSpring = spring({
    frame: Math.max(0, frame - 5),
    fps,
    config: {
      damping: 13,
      stiffness: 155,
      mass: 0.75,
    },
  });

  // Continuous slow cinematic drift after pop-out
  const driftProgress = interpolate(frame, [5, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Background blur & darken as subject pops out
  const bgBlur = interpolate(popSpring, [0, 1], [0, 13]);
  const bgBrightness = interpolate(popSpring, [0, 1], [0.95, 0.36]);
  const bgScale =
    interpolate(enterProgress, [0, 1], [1.08, 1.0]) *
    interpolate(popSpring, [0, 1], [1.0, 0.97]) *
    interpolate(driftProgress, [0, 1], [1.0, 0.985]);

  // Subject 3D pop-out scale & vertical lift towards viewer
  const subjectScale =
    interpolate(enterProgress, [0, 1], [1.08, 1.0]) *
    (interpolate(popSpring, [0, 1], [1.0, popScaleTarget]) +
      driftProgress * 0.035);

  const subjectTranslateY =
    interpolate(popSpring, [0, 1], [0, popTranslateY]) - driftProgress * 8;

  // Dynamic drop shadow intensity as subject separates from background
  const shadowAlpha = interpolate(popSpring, [0, 1], [0, 0.88]);
  const shadowBlur = interpolate(popSpring, [0, 1], [0, 42]);
  const shadowOffsetY = interpolate(popSpring, [0, 1], [0, 26]);
  const redRimAlpha = interpolate(popSpring, [0, 1], [0, 0.25]);

  // Subtle camera flash at impact frame 4..14
  const impactFlash = interpolate(frame, [4, 6, 15], [0, 0.14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Exit transition zoom & fade
  const containerScale = interpolate(exitProgress, [0, 1], [1.0, 1.08]);
  const containerOpacity = interpolate(exitProgress, [0, 1], [1.0, 0.0]);

  // Dimensions for 3:4 source image (960x1280) scaled to fill 1080 width -> 1215 x 1620
  const photoWidth = 1215;
  const photoHeight = 1620;
  const photoLeft = (1080 - photoWidth) / 2;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#06080e",
        transform: `scale(${containerScale})`,
        opacity: containerOpacity,
        overflow: "hidden",
      }}
    >
      {/* 1. Ambient Full-Bleed 9:16 Backdrop */}
      <AbsoluteFill
        style={{
          filter: "blur(36px) brightness(0.24) contrast(1.18) saturate(0.85)",
          transform: "scale(1.16)",
        }}
      >
        <Img
          src={staticFile(bgSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </AbsoluteFill>

      {/* 2. Original Photo Background Layer (blurs & recedes on pop-out) */}
      <div
        style={{
          position: "absolute",
          left: photoLeft,
          top: frameTopOffset,
          width: photoWidth,
          height: photoHeight,
          transformOrigin: `${popOriginX} ${popOriginY}`,
          transform: `scale(${bgScale})`,
          filter: `blur(${bgBlur.toFixed(1)}px) brightness(${bgBrightness.toFixed(
            2
          )}) contrast(1.12) saturate(0.85)`,
        }}
      >
        <Img
          src={staticFile(bgSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* 3. Cinematic Upper & Lower Vignette + Warm Depth Glow */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(circle at ${popOriginX} 44%, rgba(255, 45, 68, ${(
            0.2 * popSpring
          ).toFixed(3)}) 0%, rgba(0, 0, 0, 0) 58%),
            linear-gradient(180deg, rgba(4, 6, 12, ${interpolate(
              popSpring,
              [0, 1],
              [0.5, 0.9]
            ).toFixed(2)}) 0%, rgba(4, 6, 12, ${interpolate(
            popSpring,
            [0, 1],
            [0.18, 0.56]
          ).toFixed(2)}) 32%, rgba(4, 6, 12, 0.14) 70%, rgba(4, 6, 12, 0.82) 100%)
          `,
        }}
      />

      {/* 4. Extracted Subject 3D Pop-Out Layer */}
      <div
        style={{
          position: "absolute",
          left: photoLeft,
          top: frameTopOffset,
          width: photoWidth,
          height: photoHeight,
          zIndex: 20,
          transformOrigin: `${popOriginX} ${popOriginY}`,
          transform: `translateY(${subjectTranslateY.toFixed(
            1
          )}px) scale(${subjectScale.toFixed(4)})`,
          filter: `drop-shadow(0px ${shadowOffsetY.toFixed(
            1
          )}px ${shadowBlur.toFixed(1)}px rgba(0, 0, 0, ${shadowAlpha.toFixed(
            2
          )})) drop-shadow(0px 0px 22px rgba(255, 45, 68, ${redRimAlpha.toFixed(
            2
          )})) contrast(1.05) saturate(1.04)`,
        }}
      >
        <Img
          src={staticFile(cutoutSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* 5. Choreographed Staggered Editorial Headline */}
      <AnimatedHeadline
        lines={lines}
        top={headlineTop}
        lineGap={lineGap}
        sceneDuration={60}
        enterStartFrame={3}
        exitStartFrame={47}
      />

      {/* 6. Subtle Lower-Third Cinematic Gradient */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 220,
          zIndex: 26,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(4, 6, 12, 0.78) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 7. Impact Light Flash Overlay */}
      {impactFlash > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#ffffff",
            opacity: impactFlash,
            zIndex: 30,
            mixBlendMode: "overlay",
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

const FinalVideoScene: React.FC = () => {
  const frame = useCurrentFrame();

  // Smooth entrance from Scene 4 (frames 0..8)
  const enterProgress = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Gentle cinematic camera push on the patient walking video (frames 0..120)
  const videoScale = interpolate(frame, [0, 120], [1.06, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Smooth professional finish fade-to-black at the very end (frames 108..120 = 11.6s..12.0s)
  const endFadeOut = interpolate(frame, [108, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  // Subtle impact flash when final headline appears
  const impactFlash = interpolate(frame, [5, 7, 17], [0, 0.14, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#05070c",
        overflow: "hidden",
      }}
    >
      {/* 1. Actual Provided Patient Walking Video (0s–4s, muted ambient noise, cinematic color grade) */}
      <AbsoluteFill
        style={{
          transform: `scale(${videoScale.toFixed(4)})`,
          filter: "contrast(1.09) saturate(1.06) brightness(0.94)",
        }}
      >
        <OffthreadVideo
          src={staticFile("generated/video/scene5_patient_walk.mp4")}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </AbsoluteFill>

      {/* 2. Cinematic Vignette & Upper-Third Gradient for Headline Readability */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(circle at 50% 18%, rgba(255, 45, 68, 0.16) 0%, rgba(0, 0, 0, 0) 55%),
            linear-gradient(180deg, rgba(4, 6, 12, 0.88) 0%, rgba(4, 6, 12, 0.52) 28%, rgba(4, 6, 12, 0.04) 55%, rgba(4, 6, 12, 0.72) 100%)
          `,
          pointerEvents: "none",
        }}
      />

      {/* 3. Final Headline: "Succeed with Purpose." */}
      <AnimatedHeadline
        lines={[
          {
            text: "Succeed with",
            color: "white",
            fontSize: 64,
            fontWeight: 600,
            letterSpacing: "0.025em",
          },
          {
            text: "Purpose.",
            color: "red",
            fontSize: 88,
            fontWeight: 700,
            letterSpacing: "0.02em",
            pillHighlight: true,
          },
        ]}
        top={118}
        lineGap={10}
        sceneDuration={120}
        enterStartFrame={5}
        exitStartFrame={102}
      />

      {/* 4. Entrance flash */}
      {enterProgress < 1 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#06080e",
            opacity: 1 - enterProgress,
            zIndex: 28,
            pointerEvents: "none",
          }}
        />
      )}

      {impactFlash > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#ffffff",
            opacity: impactFlash,
            zIndex: 29,
            mixBlendMode: "overlay",
            pointerEvents: "none",
          }}
        />
      )}

      {/* 5. Smooth Professional End Finish */}
      {endFadeOut > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#04060a",
            opacity: endFadeOut,
            zIndex: 30,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const RehabPromoVideo: React.FC = () => {
  useCustomFonts();

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070c" }}>
      {/* Scene 1 (0–2s, frames 0–60): 1.jpg — "YEARS OF KNEE PAIN." */}
      <Sequence from={0} durationInFrames={60}>
        <CutoutPopScene
          sceneIndex={1}
          bgSrc="assets/input/1.jpg"
          cutoutSrc="generated/cutouts/cutout_1.png"
          lines={[
            {
              text: "YEARS OF",
              color: "white",
              fontSize: 56,
              fontWeight: 600,
              letterSpacing: "0.14em",
            },
            {
              text: "KNEE PAIN.",
              color: "red",
              fontSize: 82,
              fontWeight: 700,
              letterSpacing: "0.04em",
              pillHighlight: true,
            },
          ]}
          frameTopOffset={300}
          headlineTop={108}
          lineGap={10}
          popOriginX="50%"
          popOriginY="58%"
          popScaleTarget={1.12}
          popTranslateY={-22}
        />
      </Sequence>

      {/* Scene 2 (2–4s, frames 60–120): 2.jpg — "ONE DECISION TO CHANGE THE JOURNEY." */}
      <Sequence from={60} durationInFrames={60}>
        <CutoutPopScene
          sceneIndex={2}
          bgSrc="assets/input/2.jpg"
          cutoutSrc="generated/cutouts/cutout_2.png"
          lines={[
            {
              text: "ONE DECISION",
              color: "red",
              fontSize: 64,
              fontWeight: 700,
              letterSpacing: "0.05em",
              pillHighlight: true,
            },
            {
              text: "TO CHANGE",
              color: "white",
              fontSize: 50,
              fontWeight: 600,
              letterSpacing: "0.12em",
            },
            {
              text: "THE JOURNEY.",
              color: "white",
              fontSize: 68,
              fontWeight: 700,
              letterSpacing: "0.04em",
            },
          ]}
          frameTopOffset={265}
          headlineTop={102}
          lineGap={8}
          popOriginX="66%"
          popOriginY="62%"
          popScaleTarget={1.14}
          popTranslateY={-26}
        />
      </Sequence>

      {/* Scene 3 (4–6s, frames 120–180): 3.jpg — "Precision Care." */}
      <Sequence from={120} durationInFrames={60}>
        <CutoutPopScene
          sceneIndex={3}
          bgSrc="assets/input/3.jpg"
          cutoutSrc="generated/cutouts/cutout_3.png"
          lines={[
            {
              text: "Precision",
              color: "red",
              fontSize: 80,
              fontWeight: 700,
              letterSpacing: "0.025em",
              pillHighlight: true,
            },
            {
              text: "Care.",
              color: "white",
              fontSize: 84,
              fontWeight: 700,
              letterSpacing: "0.025em",
            },
          ]}
          frameTopOffset={290}
          headlineTop={106}
          lineGap={8}
          popOriginX="52%"
          popOriginY="58%"
          popScaleTarget={1.11}
          popTranslateY={-20}
        />
      </Sequence>

      {/* Scene 4 (6–8s, frames 180–240): 4.jpg (clean) — "Every Step Matters." */}
      <Sequence from={180} durationInFrames={60}>
        <CutoutPopScene
          sceneIndex={4}
          bgSrc="generated/cutouts/bg_4_clean.jpg"
          cutoutSrc="generated/cutouts/cutout_4.png"
          lines={[
            {
              text: "Every Step",
              color: "red",
              fontSize: 76,
              fontWeight: 700,
              letterSpacing: "0.025em",
              pillHighlight: true,
            },
            {
              text: "Matters.",
              color: "white",
              fontSize: 82,
              fontWeight: 700,
              letterSpacing: "0.025em",
            },
          ]}
          frameTopOffset={280}
          headlineTop={108}
          lineGap={8}
          popOriginX="50%"
          popOriginY="58%"
          popScaleTarget={1.12}
          popTranslateY={-22}
        />
      </Sequence>

      {/* Scene 5 (8–12s, frames 240–360): Patient Walking Video — "Succeed with Purpose." */}
      <Sequence from={240} durationInFrames={120}>
        <FinalVideoScene />
      </Sequence>

      {/* Synchronized Cinematic Music & Sound Effects Track */}
      <Audio src={staticFile("generated/audio/rehab_soundtrack.wav")} />
    </AbsoluteFill>
  );
};
