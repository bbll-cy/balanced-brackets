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

for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  if (b === 10) {
    // LF ends the line.
    out.push(ok && depth === 0 ? "true\n" : "false\n");
    depth = 0;
    ok = true;
    lineStart = i + 1;
  } else if (ok) {
    if (b === 40 || b === 91 || b === 123) {
      // ( [ {
      stack[depth++] = b;
    } else if (b === 41 || b === 93 || b === 125) {
      // ) ] } — must match the most recent opener.
      const need = b === 41 ? 40 : b === 93 ? 91 : 123;
      if (depth === 0 || stack[depth - 1] !== need) {
        ok = false;
      } else {
        depth--;
      }
    }
  }
}
// A file not ending in LF has one last partial line.
if (lineStart < buf.length) {
  out.push(ok && depth === 0 ? "true\n" : "false\n");
}

writeFileSync(`${outputDir}/${id}.out`, out.join(""));
