import { GoogleGenAI } from "@google/genai";
import * as dotenv from "dotenv";
import * as path from "path";

// Load environment variables strictly from .env.local or .env
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn(
    "⚠️ Warning: GEMINI_API_KEY is not defined in .env.local. Gemini API calls will fail until configured."
  );
}

/**
 * Server-side / CLI-side Google GenAI Client instance.
 * IMPORTANT: Never import or bundle this into frontend / client Remotion components!
 */
export const ai = new GoogleGenAI({
  apiKey: apiKey || "",
});

export default ai;
