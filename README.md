# JSONL Object Filter

![Node 22](https://img.shields.io/badge/Node.js-22-339933?logo=node.js&logoColor=white)
![License MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![make.fun entry](https://img.shields.io/badge/make.fun-entry-ff69b4)

## About

A zero-dependency Node.js 22 solution for the **First to pass: JSONL object filter** competition on make.fun.

The program reads the single `<id>.in` file inside `/input` and writes `/output/<id>.out` with the same `<id>`. Every line that parses per RFC 8259 as a single JSON value whose top level is an object is preserved **byte-for-byte** (including leading/trailing spaces, tabs, and any CR before LF), in order, each terminated by a single LF (`0x0A`). All other lines—arrays, strings, numbers, booleans, `null`, malformed JSON, and blank or whitespace-only lines—are dropped. An empty input or a file with no matching lines still produces an empty output file.

### Approach

- **Raw Buffer scanning**: Reads the input file as a `Buffer` and splits strictly on LF (`0x0A`) bytes, so CR (`0x0D`), horizontal tabs, spaces, and trailing bytes on lines without a final LF are never altered.
- **Fast pre-filter**: For each line, finds the first byte that is not SP (`0x20`), HT (`0x09`), or CR (`0x0D`). Lines that do not start with `{` (`0x7B`) are discarded without invoking `JSON.parse`.
- **RFC 8259 validation**: Candidate lines are validated with `JSON.parse` (enforcing strict RFC 8259 syntax, rejecting NBSP/form-feed whitespace, raw control characters, bad escapes, and leading zeros, while accepting duplicate keys, `__proto__`, `1e400`, lone surrogate escapes, and deep nesting up to 1000).
- **Single-pass byte preservation**: Kept line slices and single LF bytes are collected and written in one `writeFileSync` call without re-serializing JSON.
- **Built-ins only**: Uses only `node:fs` and `node:path`—no external packages, no network access, no CLI arguments.

### How to Run

With `/input/<id>.in` present and `/output` writable:

```sh
node /bot/main.ts
```

The filtered output is written to `/output/<id>.out`. Nothing is required on stdout.
