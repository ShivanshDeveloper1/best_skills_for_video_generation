const { execSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const artifactDir = "C:\\Users\\arvin\\.gemini\\antigravity\\brain\\e62ba029-f87c-4e67-8c96-ea54003b1b30";
const framesDir = path.resolve(process.cwd(), "public/generated/frames");

const sources = {
  slight: path.join(artifactDir, "ai_mouth_slight_1794483116541.jpg"),
  mid: path.join(artifactDir, "ai_mouth_mid_1794483133369.jpg"),
  wide: path.join(artifactDir, "ai_mouth_wide_1794483151665.jpg"),
  round: path.join(artifactDir, "ai_mouth_round_1794483167498.jpg"),
  blink: path.join(artifactDir, "ai_blink_1794483187183.jpg"),
};

// Copy raw files into public/generated/frames for preservation
for (const [key, srcPath] of Object.entries(sources)) {
  const destRaw = path.join(framesDir, `raw_${key}.jpg`);
  fs.copyFileSync(srcPath, destRaw);
}

// 1. Create feathered mouth overlay PNGs (460x460 RGBA)
// Mouth & lower jaw region in 460x460 crop: center (233, 350), radii rx=115, ry=88
// Smooth elliptical falloff from d=0.55 to d=1.0
const mouthNames = ["slight", "mid", "wide", "round"];
for (const name of mouthNames) {
  const inFile = path.join(framesDir, `raw_${name}.jpg`);
  const outFile = path.join(framesDir, `mouth_${name}.png`);
  // Scale to 460x460, convert to RGBA, apply smooth elliptical alpha feather around (233, 350)
  const vf = [
    "scale=460:460:flags=lanczos",
    "format=rgba",
    "geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip((1-hypot((X-233)/115,(Y-350)/88))/0.42,0,1)'",
  ].join(",");

  const cmd = `ffmpeg -y -i "${inFile}" -vf "${vf}" -frames:v 1 -update 1 "${outFile}"`;
  execSync(cmd, { stdio: "inherit" });
  console.log(`Created feathered mouth layer: ${outFile}`);
}

// 2. Create feathered eye-blink overlay PNG (460x460 RGBA)
// Eyes region in 460x460 crop: center (236, 222), radii rx=135, ry=48
{
  const inFile = path.join(framesDir, "raw_blink.jpg");
  const outFile = path.join(framesDir, "eyes_blink.png");
  const vf = [
    "scale=460:460:flags=lanczos",
    "format=rgba",
    "geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip((1-hypot((X-236)/135,(Y-222)/48))/0.40,0,1)'",
  ].join(",");

  const cmd = `ffmpeg -y -i "${inFile}" -vf "${vf}" -frames:v 1 -update 1 "${outFile}"`;
  execSync(cmd, { stdio: "inherit" });
  console.log(`Created feathered eye-blink layer: ${outFile}`);
}

// 3. Create a full-frame verification composite (girl.png + mouth_mid + eyes_blink) to inspect seam quality
{
  const baseGirl = path.resolve(process.cwd(), "public/assets/input/girl.png");
  const mouthMid = path.join(framesDir, "mouth_mid.png");
  const mouthWide = path.join(framesDir, "mouth_wide.png");
  const testOutMid = path.join(framesDir, "test_composite_mid.png");
  const testOutWide = path.join(framesDir, "test_composite_wide.png");

  execSync(
    `ffmpeg -y -i "${baseGirl}" -i "${mouthMid}" -filter_complex "[0:v][1:v]overlay=240:420:format=auto" -frames:v 1 -update 1 "${testOutMid}"`,
    { stdio: "inherit" }
  );
  execSync(
    `ffmpeg -y -i "${baseGirl}" -i "${mouthWide}" -filter_complex "[0:v][1:v]overlay=240:420:format=auto" -frames:v 1 -update 1 "${testOutWide}"`,
    { stdio: "inherit" }
  );
  console.log("Created full-frame test composites!");
}
