const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const outputDir = path.resolve(__dirname, "../public/generated/video");
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const sampleFile = path.join(outputDir, "test-sample.mp4");

console.log("=== Step 1: Checking FFmpeg version ===");
const ffmpegVer = execSync("ffmpeg -version", { encoding: "utf-8" }).split("\n")[0];
console.log("FFmpeg version:", ffmpegVer);

console.log("\n=== Step 2: Creating a 1-second test video sample ===");
// Generates a 1-second 640x360 30fps color test video
const ffmpegCmd = `ffmpeg -y -f lavfi -i testsrc=duration=1:size=640x360:rate=30 -c:v libx264 -pix_fmt yuv420p "${sampleFile}"`;
execSync(ffmpegCmd, { stdio: "inherit" });
console.log("Generated sample at:", sampleFile);

console.log("\n=== Step 3: Inspecting media with FFprobe ===");
const probeCmd = `ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,duration -of json "${sampleFile}"`;
const probeOutput = execSync(probeCmd, { encoding: "utf-8" });
console.log("FFprobe stream inspection output:\n", probeOutput);

console.log("✅ FFmpeg and FFprobe verification completed successfully!");
