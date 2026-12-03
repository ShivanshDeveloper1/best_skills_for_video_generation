// Converts the SadTalker output into a Remotion-ready background clip:
// 1080x1920, 30 fps, H.264, NO audio (the original voiceover is added by Remotion).
const { execFileSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const dir = path.resolve(__dirname, "../public/generated/video");
const input = path.join(dir, "sadtalker_raw.mp4");
const output = path.join(dir, "sadtalker_lipsync.mp4");
const audio = path.resolve(__dirname, "../public/assets/input/voiceover.wav.wav");

if (!fs.existsSync(input)) {
  console.error("Missing " + input + "\nDownload sadtalker_raw.mp4 from Colab and place it there first.");
  process.exit(1);
}

const probe = (file) =>
  parseFloat(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file], {
      encoding: "utf-8",
    })
  );

execFileSync(
  "ffmpeg",
  [
    "-y", "-i", input, "-an",
    "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p",
    "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-movflags", "+faststart", output,
  ],
  { stdio: "inherit" }
);

const v = probe(output);
const a = probe(audio);
console.log(`\nClip: ${v.toFixed(3)}s | Voiceover: ${a.toFixed(3)}s | diff: ${(v - a).toFixed(3)}s`);
if (Math.abs(v - a) > 0.15) console.warn("WARNING: duration differs by more than 0.15s - check the Colab result.");
else console.log("OK: durations match. Set USE_SADTALKER_CLIP = true in src/Composition.tsx.");
