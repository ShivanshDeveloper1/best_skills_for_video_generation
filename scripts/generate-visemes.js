const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const { GoogleGenAI } = require("@google/genai");

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const cropPath = path.resolve(process.cwd(), "public/generated/frames/face_crop_check.png");
const base64Crop = fs.readFileSync(cropPath).toString("base64");

const imageModels = [
  "gemini-3.1-flash-image",
  "gemini-3-pro-image",
  "gemini-2.5-flash-image",
  "gemini-nano-banana-2.1",
];

const targets = [
  {
    name: "viseme_1_slight",
    prompt:
      "Edit this exact portrait photograph of the woman: keep her identity, head position, eyes, nose, skin tone, lighting, hair, and background 100% identical. Only change her mouth so her lips are slightly parted as if softly speaking a consonant or beginning to speak (a subtle 3mm gap between upper and lower lip, natural dark oral cavity, barely visible upper teeth edge). Photorealistic studio photography, zero movement of head.",
  },
  {
    name: "viseme_2_mid",
    prompt:
      "Edit this exact portrait photograph of the woman: keep her identity, head position, eyes, nose, skin tone, lighting, hair, and background 100% identical. Only change her mouth so she is naturally speaking mid-sentence with a relaxed, natural mid-open mouth (lips parted naturally about 7mm, natural upper teeth slightly visible, realistic conversational speaking expression, not smiling excessively, not exaggerated). Photorealistic studio photography.",
  },
  {
    name: "viseme_3_wide",
    prompt:
      "Edit this exact portrait photograph of the woman: keep her identity, head position, eyes, nose, skin tone, lighting, hair, and background 100% identical. Only change her mouth so she is pronouncing a clear open vowel sound like 'aa' or 'oh' while speaking calmly into a podcast mic (mouth naturally open ~11mm, natural upper teeth and tongue inside mouth, natural slight lower jaw drop, calm serious speaking expression, no exaggerated surprise). Photorealistic studio photography.",
  },
  {
    name: "viseme_4_round",
    prompt:
      "Edit this exact portrait photograph of the woman: keep her identity, head position, eyes, nose, skin tone, lighting, hair, and background 100% identical. Only change her mouth so her lips are in a natural rounded speaking shape as if pronouncing 'oo' or 'oh' or 'sh' while speaking naturally (smaller narrower oval opening between the lips, natural studio lighting). Photorealistic studio photography.",
  },
  {
    name: "blink_closed",
    prompt:
      "Edit this exact portrait photograph of the woman: keep her identity, head position, mouth, nose, skin tone, lighting, hair, and background 100% identical. Only change her eyes so her eyelids are naturally closed in a calm mid-blink. Everything else including her closed lips must remain identical.",
  },
];

async function generateSingle(target) {
  const outPath = path.resolve(process.cwd(), `public/generated/frames/raw_${target.name}.png`);
  if (fs.existsSync(outPath)) {
    console.log(`Skipping ${target.name}, already exists.`);
    return;
  }

  for (const modelName of imageModels) {
    try {
      console.log(`Generating ${target.name} using ${modelName}...`);
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: "image/png",
                  data: base64Crop,
                },
              },
              { text: target.prompt },
            ],
          },
        ],
        config: {
          responseModalities: ["IMAGE", "TEXT"],
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p) => p.inlineData && p.inlineData.data);
      if (imgPart) {
        const buf = Buffer.from(imgPart.inlineData.data, "base64");
        fs.writeFileSync(outPath, buf);
        console.log(`✅ Saved ${outPath} (${buf.length} bytes)`);
        return;
      } else {
        console.log(`⚠️ No image part returned from ${modelName} for ${target.name}`);
      }
    } catch (err) {
      console.warn(`Model ${modelName} failed for ${target.name}: ${err.message}`);
    }
  }
  throw new Error(`All image models failed for ${target.name}`);
}

async function main() {
  for (const t of targets) {
    await generateSingle(t);
  }
  console.log("All raw viseme and blink crops generated!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
