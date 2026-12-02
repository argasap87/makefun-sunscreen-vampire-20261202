import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The entry lives in the committed entry.txt beside this file; main.ts only
// copies it to the output. No build-time tools, no network, no dependencies.
const entryPath = join(dirname(fileURLToPath(import.meta.url)), "entry.txt");

// Decode strictly: read raw bytes and reject invalid UTF-8 outright instead
// of silently replacing bad sequences (readFileSync "utf8" would swap them
// for U+FFFD and the old round-trip check could never catch it).
const raw = readFileSync(entryPath);
let LINE: string;
try {
  LINE = new TextDecoder("utf-8", { fatal: true }).decode(raw);
} catch {
  throw new Error("Entry must be valid UTF-8 text.");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputPath = join(outputDir, "entry.txt");

// Validate before writing: UTF-8 text, 1-199 chars, single line,
// no leading/trailing whitespace.
if (LINE.length < 1 || LINE.length > 199) {
  throw new Error(`Entry must be 1-199 characters, got ${LINE.length}.`);
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("Entry must be a single line.");
}
if (LINE !== LINE.trim()) {
  throw new Error("Entry must not have leading or trailing whitespace.");
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, LINE, "utf8");

// Read back and verify the file holds exactly the line.
const written = readFileSync(outputPath, "utf8");
if (written !== LINE) {
  throw new Error("Verification failed: entry.txt does not match the entry line.");
}

console.log(`Wrote ${outputPath} (${LINE.length} chars)`);
