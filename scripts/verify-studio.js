const { spawn } = require("child_process");
const http = require("http");

console.log("=== Testing Remotion Studio startup ===");

const studioProcess = spawn("npx.cmd", ["remotion", "studio", "src/index.ts", "--port=3001"], {
  shell: true,
  stdio: "pipe",
});

let serverStarted = false;

studioProcess.stdout.on("data", (data) => {
  const text = data.toString();
  process.stdout.write(text);
  if (text.includes("http://localhost:3001") || text.includes("Remotion Studio started") || text.includes("Ready")) {
    serverStarted = true;
    checkServer();
  }
});

studioProcess.stderr.on("data", (data) => {
  process.stderr.write(data.toString());
});

function checkServer() {
  console.log("\nProbing http://localhost:3001...");
  http.get("http://localhost:3001", (res) => {
    console.log(`✅ Remotion Studio responded with HTTP status code: ${res.statusCode}`);
    console.log("Shutting down test Remotion Studio instance...");
    studioProcess.kill("SIGTERM");
    process.exit(0);
  }).on("error", (err) => {
    console.error("HTTP probe error:", err.message);
  });
}

// Timeout after 30 seconds if not ready
setTimeout(() => {
  if (!serverStarted) {
    console.log("Probing fallback after 15s...");
    http.get("http://localhost:3001", (res) => {
      console.log(`✅ Remotion Studio responded with HTTP status code: ${res.statusCode}`);
      studioProcess.kill("SIGTERM");
      process.exit(0);
    }).on("error", () => {
      console.log("Timeout waiting for studio. Killing process.");
      studioProcess.kill("SIGTERM");
      process.exit(1);
    });
  }
}, 20000);
