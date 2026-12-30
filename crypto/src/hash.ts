import { readFile } from "node:fs/promises";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex } from "@noble/hashes/utils.js";

export async function hashFile(path: string | URL): Promise<string> {
  const contents = await readFile(path);
  return bytesToHex(sha256(contents));
}

export function countChangedBits(left: Uint8Array, right: Uint8Array): number {
  if (left.length !== right.length) {
    throw new RangeError("Digests must have the same length");
  }

  let changedBits = 0;
  for (let index = 0; index < left.length; index += 1) {
    let difference = left[index] ^ right[index];
    while (difference !== 0) {
      changedBits += 1;
      difference &= difference - 1;
    }
  }

  return changedBits;
}
