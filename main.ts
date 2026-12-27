// Balanced brackets checker — make.fun "First to pass: balanced brackets checker".
//
// For each line of the input file, write "true" or "false" (lowercase + LF):
// true when every bracket on that line is closed by the matching kind later
// on the same line, closers in reverse order of opening; false otherwise.
// Only ( ) [ ] { } count; every other character is ignored.
//
// Why a byte scan: the six bracket bytes and LF are all < 0x80, while every
// byte of a multi-byte UTF-8 character is >= 0x80, so scanning raw bytes can
// never mistake part of another character for a bracket or a line break.
// Lines end at LF only — never split on anything else, and never trim:
// a file ending "...\n\n" really does have a final empty line.
//
// One left-to-right pass with an explicit stack (Uint8Array + depth index,
// never recursion): an opener is pushed, a closer must match the top of the
// stack or the line fails at once, and the stack must be empty at the LF.
// A failed line is still scanned to its LF so the next line starts right.
//
// The hot loop dispatches on a precomputed byte->action table instead of
// chained comparisons: most bytes in real input are neither brackets nor LF,
// and a single table load classifies them. The stack stores the *expected
// closer* for each opener, so a closer is checked with one direct compare
// against the byte itself — no second lookup and no per-byte ternary chain.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const name = readdirSync(inputDir)[0];
const id = name.slice(0, -3); // strip ".in"
const buf = readFileSync(`${inputDir}/${name}`);

// A line holds at most 1,000,000 bytes, so at most that many openers.
const stack = new Uint8Array(1000000);
let depth = 0;
let ok = true;
const out = [];
let lineStart = 0;

// Byte -> action: 0 = ignore, 1 = opener, 2 = closer, 3 = LF (line end).
// Built once at startup; one table load classifies every byte, including LF,
// so the loop has a single dispatch instead of a compare plus a lookup.
const ACT = new Uint8Array(256);
ACT[40] = 1; ACT[91] = 1; ACT[123] = 1;   // ( [ {
ACT[41] = 2; ACT[93] = 2; ACT[125] = 2;   // ) ] }
ACT[10] = 3;                               // LF
// Opener -> the closer it expects, so the stack holds closers, not openers.
const CLOSER = new Uint8Array(256);
CLOSER[40] = 41; CLOSER[91] = 93; CLOSER[123] = 125;
const TRUE = "true\n";
const FALSE = "false\n";

for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  const a = ACT[b];
  if (a === 3) {
    // LF ends the line.
    out.push(ok && depth === 0 ? TRUE : FALSE);
    depth = 0;
    ok = true;
    lineStart = i + 1;
  } else if (ok) {
    if (a === 1) {
      stack[depth++] = CLOSER[b];
    } else if (a === 2) {
      // Must match the closer the most recent opener expects.
      if (depth === 0 || stack[depth - 1] !== b) {
        ok = false;
      } else {
        depth--;
      }
    }
  }
}
// A file not ending in LF has one last partial line.
if (lineStart < buf.length) {
  out.push(ok && depth === 0 ? TRUE : FALSE);
}

writeFileSync(`${outputDir}/${id}.out`, out.join(""));
