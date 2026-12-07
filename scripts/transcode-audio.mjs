#!/usr/bin/env node
// Audio transcoding script for production: WAV -> Opus (OGG container)
// Run with: node scripts/transcode-audio.mjs

import { spawn } from "child_process";
import { promises as fs } from "fs";
import path from "path";

const AUDIO_DIR = path.resolve("public/assets/audio");
const OUTPUT_DIR = path.resolve("public/assets/audio/opus");

const FILES = [
  "celestial-ambient.wav",
  "library-ambient.wav",
  "alchemy-ambient.wav",
  "crystal-selection.wav",
  "star-glimmer.wav",
  "focus-whoosh.wav",
  "realm-travel.wav",
  "gateway-arrival.wav",
  "milestone-light.wav",
  "chart-focus.wav",
  "starforge-customize.wav",
];

async function transcode(inputFile, outputFile) {
  return new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-i", inputFile,
      "-c:a", "libopus",
      "-b:a", "128k",
      "-application", "audio",
      outputFile,
    ];
    const proc = spawn("ffmpeg", args, { stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    proc.stderr.on("data", (d) => (stderr += d.toString()));
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited ${code}: ${stderr}`));
    });
  });
}

async function main() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  console.log(`Transcoding ${FILES.length} WAV files to Opus in ${OUTPUT_DIR}...`);
  
  for (const file of FILES) {
    const input = path.join(AUDIO_DIR, file);
    const output = path.join(OUTPUT_DIR, file.replace(/\.wav$/, ".opus"));
    try {
      const stats = await fs.stat(input);
      console.log(`  ${file} (${(stats.size / 1024).toFixed(1)} KB) -> ${path.basename(output)}`);
      await transcode(input, output);
      const outStats = await fs.stat(output);
      console.log(`    ✓ ${(outStats.size / 1024).toFixed(1)} KB (${((1 - outStats.size / stats.size) * 100).toFixed(1)}% reduction)`);
    } catch (e) {
      console.error(`    ✗ Failed: ${e.message}`);
    }
  }
  
  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
