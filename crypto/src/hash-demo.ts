import { readFile } from "node:fs/promises";
import { countChangedBits, hashFile } from "./hash.ts";

const originalPath = new URL("../test/fixtures/sample.txt", import.meta.url);
const modifiedPath = new URL(
  "../test/fixtures/sample-modified.txt",
  import.meta.url,
);

const [originalBytes, modifiedBytes] = await Promise.all([
  readFile(originalPath),
  readFile(modifiedPath),
]);

const changedBytes = originalBytes.reduce(
  (count, byte, index) => count + Number(byte !== modifiedBytes[index]),
  0,
);
if (originalBytes.length !== modifiedBytes.length || changedBytes !== 1) {
  throw new Error("The sample files must differ by exactly one byte");
}

const [originalHash, modifiedHash] = await Promise.all([
  hashFile(originalPath),
  hashFile(modifiedPath),
]);

if (originalHash === modifiedHash) {
  throw new Error("Changing one byte unexpectedly produced the same SHA-256 digest");
}

const changedDigestBits = countChangedBits(
  Buffer.from(originalHash, "hex"),
  Buffer.from(modifiedHash, "hex"),
);

console.log(`sample.txt:          ${originalHash}`);
console.log(`sample-modified.txt: ${modifiedHash}`);
console.log(`Digest bits changed: ${changedDigestBits} / 256`);
