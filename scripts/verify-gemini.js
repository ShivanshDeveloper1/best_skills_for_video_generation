const { GoogleGenAI } = require("@google/genai");
const dotenv = require("dotenv");
const path = require("path");

// Load .env.local first, fallback to .env
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const apiKey = process.env.GEMINI_API_KEY;

console.log("=== Gemini API Authentication & Environment Verification ===");

if (!apiKey || apiKey === "your_gemini_api_key_here") {
  console.log("⚠️  GEMINI_API_KEY is currently unset or placeholder in .env.local");
  console.log("👉 Action needed: Open .env.local and set your Google AI Studio API key:");
  console.log("   GEMINI_API_KEY=AIzaSy...");
  console.log("ℹ️  Skipping live API call to avoid authentication errors.");
  process.exit(0);
}

console.log("🔑 GEMINI_API_KEY found in environment (masked):", apiKey.slice(0, 6) + "..." + apiKey.slice(-4));

async function verifyAuth() {
  try {
    const ai = new GoogleGenAI({ apiKey });
    console.log("📡 Contacting Google GenAI API to verify credentials...");
    
    // Test basic connectivity and model availability without generating media
    const model = await ai.models.get({ model: "gemini-3.8-flash" });
    console.log("✅ Authentication successful!");
    console.log("Verified model:", model.name || "gemini-3.8-flash");
    console.log("API status: Connected and ready for prompt/orchestration workflows.");
  } catch (err) {
    console.error("❌ Authentication test failed:", err.message || err);
    process.exit(1);
  }
}

verifyAuth();
