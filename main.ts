// Strategy: scan the raw /input/<id>.in Buffer in a single pass splitting only
// on LF (0x0A) bytes. Without allocating per-line views for rejected lines,
// skip only RFC 8259 horizontal/CR whitespace (SP, HT, CR) to confirm the line
// begins with '{' (0x7B), then strictly decode UTF-8 (fatal, ignoreBOM) and
// validate with JSON.parse for a non-null, non-array object. Record exact byte
// offsets for kept lines, assemble one output Buffer (preserving every byte and
// adding a single LF per kept line), and always write /output/<id>.out once.

import fs from 'node:fs';
import path from 'node:path';

const INPUT_DIR = '/input';
const OUTPUT_DIR = '/output';

const LF = 0x0a;
const CR = 0x0d;
const HT = 0x09;
const SP = 0x20;
const LBRACE = 0x7b;

const UTF8_DECODER = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function resolvePaths() {
  const inputFiles = fs.readdirSync(INPUT_DIR).filter((name) => name.endsWith('.in'));
  if (inputFiles.length !== 1) {
    throw new Error(`Expected exactly one .in file in ${INPUT_DIR}, found ${inputFiles.length}`);
  }
  const inputName = inputFiles[0];
  const outputName = `${path.basename(inputName, '.in')}.out`;
  return {
    inputPath: path.join(INPUT_DIR, inputName),
    outputPath: path.join(OUTPUT_DIR, outputName),
  };
}

function startsWithJsonObject(buf, start, end) {
  for (let i = start; i < end; i++) {
    const byte = buf[i];
    if (byte === SP || byte === HT || byte === CR) {
      continue;
    }
    return byte === LBRACE;
  }
  return false;
}

function isValidJsonObjectSlice(buf, start, end) {
  if (!startsWithJsonObject(buf, start, end)) {
    return false;
  }
  try {
    const text = UTF8_DECODER.decode(buf.subarray(start, end));
    const value = JSON.parse(text);
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  } catch {
    return false;
  }
}

function buildFilteredBuffer(input) {
  const length = input.length;
  if (length === 0) {
    return Buffer.alloc(0);
  }

  const keptOffsets = [];
  let outputBytes = 0;
  let lineStart = 0;

  while (lineStart < length) {
    const lfPos = input.indexOf(LF, lineStart);
    const lineEnd = lfPos === -1 ? length : lfPos;

    if (lineEnd > lineStart && isValidJsonObjectSlice(input, lineStart, lineEnd)) {
      keptOffsets.push(lineStart, lineEnd);
      outputBytes += lineEnd - lineStart + 1;
    }

    if (lfPos === -1) {
      break;
    }
    lineStart = lfPos + 1;
  }

  if (outputBytes === 0) {
    return Buffer.alloc(0);
  }

  if (outputBytes === length && input[length - 1] === LF) {
    return input;
  }

  const output = Buffer.allocUnsafe(outputBytes);
  let writePos = 0;

  for (let i = 0; i < keptOffsets.length; i += 2) {
    const start = keptOffsets[i];
    const end = keptOffsets[i + 1];
    writePos += input.copy(output, writePos, start, end);
    output[writePos++] = LF;
  }

  return output;
}

function run() {
  const { inputPath, outputPath } = resolvePaths();
  const input = fs.readFileSync(inputPath);
  const output = buildFilteredBuffer(input);

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(outputPath, output);
}

run();
