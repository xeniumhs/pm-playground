import { readFile } from 'node:fs/promises';
import { bytesToHex } from '@noble/hashes/utils.js';
import { hashBytesSha256 } from './file-hash.js';

const originalBytes = await readFile(
  new URL('../fixtures/original.txt', import.meta.url),
);
const modifiedBytes = await readFile(
  new URL('../fixtures/modified.txt', import.meta.url),
);

const fileSizesEqual = originalBytes.length === modifiedBytes.length;
if (!fileSizesEqual) {
  throw new Error('Original and modified files must have the same size.');
}

let changedInputBytes = 0;
for (let i = 0; i < originalBytes.length; i++) {
  if (originalBytes[i] !== modifiedBytes[i]) {
    changedInputBytes++;
  }
}
if (changedInputBytes !== 1) {
  throw new Error(`Expected exactly one changed input byte; found ${changedInputBytes}.`);
}

const originalHash = hashBytesSha256(originalBytes);
const modifiedHash = hashBytesSha256(modifiedBytes);
let changedHashBits = 0;
for (let i = 0; i < originalHash.length; i++) {
  let differingBits = originalHash[i] ^ modifiedHash[i];
  while (differingBits !== 0) {
    differingBits &= differingBits - 1;
    changedHashBits++;
  }
}

const totalHashBits = originalHash.length * 8;
const changedHashPercentage = (changedHashBits / totalHashBits) * 100;
const avalancheEffectDemonstrated =
  changedHashPercentage >= 40 && changedHashPercentage <= 60;

console.log(`Original file hash:  ${bytesToHex(originalHash)}`);
console.log(`Modified file hash: ${bytesToHex(modifiedHash)}\n`);
console.log(`File sizes equal: ${fileSizesEqual}`);
console.log(`Changed input bytes: ${changedInputBytes}\n`);
console.log(`Total hash bits: ${totalHashBits}`);
console.log(`Changed hash bits: ${changedHashBits}`);
console.log(`Changed hash percentage: ${changedHashPercentage.toFixed(2)}%\n`);
console.log(`Avalanche effect demonstrated: ${avalancheEffectDemonstrated}`);
