import { argon2id } from '@noble/hashes/argon2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';

const password = 'correct horse battery staple';
const passwordBytes = new TextEncoder().encode(password);
const argon2Options = { t: 3, m: 65536, p: 1, dkLen: 32 };
const argon2Iterations = 3;
const sha256Iterations = 1000;

let argon2FirstRunMs = 0;
let argon2TotalMs = 0;
let argon2SubsequentTotalMs = 0;
let salt = new Uint8Array(16);
let derivedKey = new Uint8Array(32);

for (let i = 0; i < argon2Iterations; i++) {
  const currentSalt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  const start = performance.now();
  const currentKey = argon2id(passwordBytes, currentSalt, argon2Options);
  const elapsedMs = performance.now() - start;

  if (i === 0) {
    argon2FirstRunMs = elapsedMs;
  } else {
    argon2SubsequentTotalMs += elapsedMs;
  }
  argon2TotalMs += elapsedMs;
  salt = currentSalt;
  derivedKey = currentKey;
}

const argon2AverageMs = argon2TotalMs / argon2Iterations;
const argon2SubsequentAverageMs =
  argon2SubsequentTotalMs / (argon2Iterations - 1);

let sha256FirstRunMs = 0;
let sha256TotalMs = 0;
let sha256SubsequentTotalMs = 0;
let passwordHash = new Uint8Array(32);

for (let i = 0; i < sha256Iterations; i++) {
  const start = performance.now();
  passwordHash = sha256(passwordBytes);
  const elapsedMs = performance.now() - start;

  if (i === 0) {
    sha256FirstRunMs = elapsedMs;
  } else {
    sha256SubsequentTotalMs += elapsedMs;
  }
  sha256TotalMs += elapsedMs;
}

const sha256AverageMs = sha256TotalMs / sha256Iterations;
const sha256SubsequentAverageMs =
  sha256SubsequentTotalMs / (sha256Iterations - 1);
const slowerFactor = argon2AverageMs / sha256AverageMs;

console.log(`Password: ${password}\n`);
console.log('ARGON2ID:');
console.log(`Salt: ${bytesToHex(salt)}`);
console.log(`Derived key: ${bytesToHex(derivedKey)}`);
console.log(
  `Execution time: ${argon2AverageMs.toFixed(2)} ms average (${argon2Iterations} derivations)`,
);
console.log(
  `First run: ${argon2FirstRunMs.toFixed(2)} ms; subsequent average: ${argon2SubsequentAverageMs.toFixed(2)} ms\n`,
);

console.log('SHA-256:');
console.log(`Hash: ${bytesToHex(passwordHash)}`);
console.log(
  `Execution time: ${sha256AverageMs.toFixed(4)} ms average (${sha256Iterations} hashes)`,
);
console.log(
  `First run: ${sha256FirstRunMs.toFixed(4)} ms; subsequent average: ${sha256SubsequentAverageMs.toFixed(4)} ms\n`,
);

console.log('PERFORMANCE COMPARISON:');
console.log(
  `Argon2id is approximately ${slowerFactor.toFixed(2)} times slower than SHA-256.`,
);
