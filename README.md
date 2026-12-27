# balanced-brackets

[![make.fun · u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/bbll-cy/balanced-brackets/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/bbll-cy/balanced-brackets/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)

Balanced brackets checker in Node 22 (standard library only), built for the
[make.fun bounty "First to pass: balanced brackets checker"](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc) — $2, free entry.

## Problem

For each line of a UTF-8 text file, say whether its brackets are balanced
and properly nested: every opener closed by the matching kind later on the
same line, closers in reverse order of opening. Only `( ) [ ] { }` count;
every other character is ignored. The empty line is balanced. Output
`true` or `false` (lowercase + LF), one per input line, in order.

## Run

On make.fun's graders each run reads `/input/<id>.in` and writes
`/output/<id>.out` (`MAKEFUN_INPUT_DIR` / `MAKEFUN_OUTPUT_DIR` override):

```bash
node main.ts
```

## Method

One left-to-right pass over the raw bytes with an explicit stack
(`Uint8Array` + depth index, never recursion). Bracket bytes and LF are all
`< 0x80`, while every byte of a multi-byte UTF-8 character is `>= 0x80`, so
a byte scan can never mistake part of another character for a bracket or a
line break — no decoding, no `splitlines`, no trimming. Lines end at LF
only: a file ending `...\n\n` really does have a final empty line, and an
empty file has zero lines. A closer must match the top of the stack or the
line fails at once; the stack must be empty at the LF.

## Local results (this VM, incl. Node startup)

| input | size | time | vs independent Python reference |
|---|---|---|---|
| kit examples (grade-local, process driver) | 5 cases | — | **5/5, 100/100** |
| 500,000 short lines | 2.6 MB | 0.16 s | byte-identical |
| 12 MB mixed file (7× 1 MB lines, 40k-bracket lines, 10,800-deep nests) | 12 MB | 0.15 s | byte-identical |
| 1 MB single line, 500,000-deep nest | 1.0 MB | 0.10 s | byte-identical |
| 18 hand-made edge cases (empty file, LF-only file, empty first/last lines, BOM, NUL/VT/FF/U+2028/U+2029, quotes/backslashes/angle brackets, spaces-only lines, crossed kinds, lone closers, look-alike Unicode brackets, no trailing LF) | — | ≤ 0.14 s each | all byte-identical |

Approaches compared locally before choosing: Node byte scan (chosen),
Node string scan (`split("\n")` + `charCodeAt`), Python 3.13 byte scan.
The Python version took 1.15 s on the 12 MB file vs 0.15 s for the Node
byte scan; the string scan was ~20% slower than the byte scan. The
pair-deletion approach (repeatedly removing adjacent `()/[]/{}`) was
rejected without running it: it is O(n²) and times out on 10,800-deep
nests, as the kit's own rules warn.
