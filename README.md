# JSONL Object Filter

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/seviragrup45/grupE-jsonl-object-filter/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/seviragrup45/grupE-jsonl-object-filter/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

## About

A zero-dependency Node.js 22 solution for the **First to pass: JSONL object filter** competition on make.fun.

The program reads the single `<id>.in` file inside `/input` and writes `/output/<id>.out` with the same `<id>`. Every line that parses per RFC 8259 as a single JSON value whose top level is an object is preserved **byte-for-byte** (including leading/trailing spaces, tabs, and any CR before LF), in order, each terminated by a single LF (`0x0A`). All other lines—arrays, strings, numbers, booleans, `null`, malformed JSON, and blank or whitespace-only lines—are dropped. An empty input or a file with no matching lines still produces an empty output file.

### Approach

- **Raw Buffer scanning**: Reads the input file as a `Buffer` and splits strictly on LF (`0x0A`) bytes, so CR (`0x0D`), horizontal tabs, spaces, and trailing bytes on lines without a final LF are never altered.
- **Zero-allocation pre-filter**: Scans raw byte indices `[start, end)` to find the first byte that is not SP (`0x20`), HT (`0x09`), or CR (`0x0D`). Lines that do not start with `{` (`0x7B`) are discarded without creating line views or invoking `JSON.parse`.
- **Strict UTF-8 & RFC 8259 validation**: Candidate lines are decoded with `TextDecoder('utf-8', { fatal: true, ignoreBOM: true })` (rejecting invalid UTF-8 byte sequences while preserving valid multi-byte UTF-8 and ASCII lone surrogate escapes) and validated with `JSON.parse` (enforcing strict RFC 8259 syntax, rejecting NBSP/form-feed whitespace, raw control characters, bad escapes, and leading zeros, while accepting duplicate keys, `__proto__`, `1e400`, lone surrogate escapes, and deep nesting up to 1000).
- **Single-pass byte preservation**: Records byte offsets for kept lines, copies exact slices plus a single LF byte into one output `Buffer` (or returns the input buffer directly when every line is kept and ends with LF), and writes once with `writeFileSync`.
- **Built-ins only**: Uses only `node:fs`, `node:path`, and the global `TextDecoder`—no external packages, no network access, no CLI arguments.

### How to Run

With `/input/<id>.in` present and `/output` writable:

```sh
node /bot/main.ts
```

The filtered output is written to `/output/<id>.out`. Nothing is required on stdout.
