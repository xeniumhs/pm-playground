import { randomBytes } from "node:crypto";
import { performance } from "node:perf_hooks";
import { sha256 } from "@noble/hashes/sha2.js";
import { derivePasswordKey } from "./key-derivation.ts";

const password = "learning-roadmap-demo-password";
const passwordBytes = new TextEncoder().encode(password);
const salt = randomBytes(16);
const sha256Iterations = 1_000;

const argonStart = performance.now();
const derivedKey = await derivePasswordKey(password, salt);
const argonMs = performance.now() - argonStart;

const shaStart = performance.now();
let shaDigest: Uint8Array | undefined;
for (let iteration = 0; iteration < sha256Iterations; iteration += 1) {
  shaDigest = sha256(passwordBytes);
}
const shaMs = (performance.now() - shaStart) / sha256Iterations;

if (derivedKey.length !== 32 || shaDigest?.length !== 32) {
  throw new Error("Expected both derivations to produce 32-byte outputs");
}

console.log(`Argon2id (t=3, m=65536 KiB, p=1): ${argonMs.toFixed(2)} ms`);
console.log(`SHA-256 (average of ${sha256Iterations}):     ${shaMs.toFixed(4)} ms`);
console.log(`Argon2id / SHA-256:              ${(argonMs / shaMs).toFixed(0)}x slower`);
