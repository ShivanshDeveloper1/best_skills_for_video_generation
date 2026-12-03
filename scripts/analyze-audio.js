const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");
const { GoogleGenAI } = require("@google/genai");

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const wavPath = path.resolve(process.cwd(), "public/assets/input/voiceover.wav.wav");
const buffer = fs.readFileSync(wavPath);

// Parse WAV header to find 'data' chunk
let offset = 12;
let sampleRate = 24000;
let numChannels = 1;
let bitsPerSample = 16;
let dataOffset = 44;
let dataSize = buffer.length - 44;

while (offset < buffer.length - 8) {
  const chunkId = buffer.toString("ascii", offset, offset + 4);
  const chunkSize = buffer.readUInt32LE(offset + 4);
  if (chunkId === "fmt ") {
    numChannels = buffer.readUInt16LE(offset + 10);
    sampleRate = buffer.readUInt32LE(offset + 12);
    bitsPerSample = buffer.readUInt16LE(offset + 22);
  } else if (chunkId === "data") {
    dataOffset = offset + 8;
    dataSize = chunkSize;
    break;
  }
  offset += 8 + chunkSize;
}

const totalSamples = Math.floor(dataSize / (bitsPerSample / 8) / numChannels);
const durationSeconds = totalSamples / sampleRate;
const fps = 30;
const totalFrames = Math.ceil(durationSeconds * fps);

console.log(`WAV Info: ${sampleRate}Hz, ${numChannels}ch, ${bitsPerSample}bit, ${totalSamples} samples, ${durationSeconds.toFixed(3)}s (${totalFrames} frames @ ${fps}fps)`);

const samplesPerFrame = sampleRate / fps;
const frames = [];

let maxRms = 0;
for (let f = 0; f < totalFrames; f++) {
  const startSample = Math.floor(f * samplesPerFrame);
  const endSample = Math.min(totalSamples, Math.floor((f + 1) * samplesPerFrame));
  const count = endSample - startSample;

  if (count <= 0) {
    frames.push({ frame: f, time: Number((f / fps).toFixed(3)), rms: 0, zcr: 0 });
    continue;
  }

  let sumSq = 0;
  let zeroCrossings = 0;
  let prevSample = 0;

  for (let i = startSample; i < endSample; i++) {
    const byteIdx = dataOffset + i * 2;
    if (byteIdx + 1 >= buffer.length) break;
    const val = buffer.readInt16LE(byteIdx) / 32768.0;
    sumSq += val * val;
    if (i > startSample && ((val >= 0 && prevSample < 0) || (val < 0 && prevSample >= 0))) {
      zeroCrossings++;
    }
    prevSample = val;
  }

  const rms = Math.sqrt(sumSq / count);
  const zcr = zeroCrossings / count;
  if (rms > maxRms) maxRms = rms;

  frames.push({
    frame: f,
    time: Number((f / fps).toFixed(3)),
    rms,
    zcr,
  });
}

// Normalize RMS and smooth slightly for natural jaw physics
const envelope = frames.map((item, idx) => {
  const normRms = maxRms > 0 ? Math.min(1, item.rms / (maxRms * 0.85)) : 0;
  const prev = idx > 0 ? Math.min(1, frames[idx - 1].rms / (maxRms * 0.85)) : normRms;
  const next = idx < frames.length - 1 ? Math.min(1, frames[idx + 1].rms / (maxRms * 0.85)) : normRms;
  // Weighted smoothing so jaw opens quickly on attack and closes smoothly
  const smoothed = Number((prev * 0.2 + normRms * 0.6 + next * 0.2).toFixed(4));
  const zcr = Number(item.zcr.toFixed(4));

  // Determine discrete viseme state:
  // 0 = closed (rest/silence)
  // 1 = slight (soft consonant / narrow vowel / transition)
  // 2 = mid (normal speech vowel / conversational open)
  // 3 = wide (emphatic open vowel 'aa' / 'ai' / high energy)
  // 4 = round/narrow (high ZCR sibilant or rounded sound)
  let viseme = 0;
  if (smoothed < 0.045) {
    viseme = 0;
  } else if (smoothed < 0.18) {
    viseme = 1;
  } else if (zcr > 0.22 && smoothed < 0.45) {
    viseme = 4;
  } else if (smoothed < 0.48) {
    viseme = 2;
  } else {
    viseme = 3;
  }

  return {
    f: item.frame,
    t: item.time,
    v: smoothed,
    z: zcr,
    m: viseme,
  };
});

// Detect contiguous speech segments separated by pauses >= 0.2s (6 frames)
const segments = [];
let inSpeech = false;
let segStart = 0;
let silenceCount = 0;

for (let f = 0; f < envelope.length; f++) {
  const isSpeaking = envelope[f].v >= 0.045;
  if (isSpeaking) {
    if (!inSpeech) {
      inSpeech = true;
      segStart = envelope[f].t;
    }
    silenceCount = 0;
  } else {
    if (inSpeech) {
      silenceCount++;
      if (silenceCount >= 5) {
        const segEnd = envelope[f - silenceCount + 1].t;
        if (segEnd - segStart >= 0.15) {
          segments.push({ start: segStart, end: segEnd, duration: Number((segEnd - segStart).toFixed(2)) });
        }
        inSpeech = false;
      }
    }
  }
}
if (inSpeech) {
  const segEnd = envelope[envelope.length - 1].t;
  segments.push({ start: segStart, end: segEnd, duration: Number((segEnd - segStart).toFixed(2)) });
}

console.log(`Detected ${segments.length} physical speech segments in WAV:`);
segments.forEach((s, i) => {
  console.log(`  [${i + 1}] ${s.start.toFixed(2)}s -> ${s.end.toFixed(2)}s (${s.duration}s)`);
});

fs.writeFileSync(
  path.resolve(process.cwd(), "src/data/audio-envelope.json"),
  JSON.stringify({ durationSeconds, fps, totalFrames, segments, envelope }, null, 2)
);
console.log("Saved src/data/audio-envelope.json");

async function transcribeWithTimestamps() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const base64Audio = buffer.toString("base64");

  const prompt = `Listen carefully to this 55.16-second Hindi/Hinglish voiceover recording.
Return a JSON array of all spoken clauses/phrases with their exact start and end timestamps in seconds (to 2 decimal places), the exact Hinglish transcript spoken in that segment, and the concise, high-impact English/Hinglish on-screen text words (and which keyword should be highlighted in RED vs WHITE, plus whether each word is 'serif-italic' or 'sans').

Here is the physical speech segment list detected from the WAV waveform to anchor your timestamps accurately:
${JSON.stringify(segments, null, 2)}

Return ONLY valid JSON with this structure:
[
  {
    "id": 1,
    "start": 0.0,
    "end": 3.5,
    "spoken": "exact words spoken",
    "onScreenPhrase": "Class 12th Physics & Chemistry",
    "words": [
      { "text": "Class 12th", "font": "sans", "color": "white" },
      { "text": "Ventilator", "font": "serif-italic", "color": "red" }
    ]
  }
]`;

  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: "audio/wav",
              data: base64Audio,
            },
          },
          { text: prompt },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
    },
  });

  const text = response.text;
  fs.writeFileSync(path.resolve(process.cwd(), "src/data/gemini-timing.json"), text);
  console.log("Saved src/data/gemini-timing.json:");
  console.log(text);
}

transcribeWithTimestamps().catch((err) => {
  console.error("Gemini transcription error:", err);
});

































