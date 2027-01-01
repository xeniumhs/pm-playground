import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

function hashBytes(contents: Uint8Array): Uint8Array {
  return sha256(contents);
}

function countDifferentBits(first: Uint8Array, second: Uint8Array): number {
  assert.equal(first.length, second.length, "Hashes must have the same length");

  let differentBits = 0;

  for (let index = 0; index < first.length; index += 1) {
    let difference = first[index] ^ second[index];

    while (difference > 0) {
      differentBits += difference & 1;
      difference >>>= 1;
    }
  }

  return differentBits;
}

// Resolve the sample relative to this script so the exercise works from any directory.
const sampleFilePath = new URL("./sample.txt", import.meta.url);

// SHA-256 hashes bytes, so read the file without changing its text encoding.
const originalContents = await readFile(sampleFilePath);
console.log("Original Content ", originalContents)
assert.ok(originalContents.length > 0, "The sample file must not be empty");

// Change one bit in one byte of a copy; the original sample file stays unchanged.
const modifiedContents = Uint8Array.from(originalContents);
modifiedContents[0] ^= 0x01;
// 1001 0011 ^ 0000 0001
console.log("Modified Content ", modifiedContents)

const originalHashBytes = hashBytes(originalContents);
const modifiedHashBytes = hashBytes(modifiedContents);
const originalHash = bytesToHex(originalHashBytes);
const modifiedHash = bytesToHex(modifiedHashBytes);
const changedHashBits = countDifferentBits(
  originalHashBytes,
  modifiedHashBytes,
);

console.log("Original SHA-256: ", originalHash);
console.log("Modified SHA-256: ", modifiedHash);
console.log(
  `Hash bits changed: ${changedHashBits} of ${originalHashBytes.length * 8}`,
);

assert.notEqual(
  originalHash,
  modifiedHash,
  "Changing one byte should produce a different SHA-256 hash",
);

console.log("Assertion passed: the original and modified hashes are different.");
