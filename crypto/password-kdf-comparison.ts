import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { argon2id } from "@noble/hashes/argon2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, randomBytes } from "@noble/hashes/utils.js";

// This public demo value is not a real account password or secret.
const samplePassword = "week-two-demo-password";
const passwordBytes = new TextEncoder().encode(samplePassword);
const salt = randomBytes(16);
//apple + 2 -> ajs90d3ikn2iwd (2)
//apple + 3 -> ajd3hn0iuc08dw
//Apple -> 3jdm39ji4-f9wn

// Argon2 costs are expressed in iterations, KiB of memory, and parallel lanes.
// These modest settings keep this local learning demo from using excessive resources.
const argon2Options = {
  t: 2,
  m: 19 * 1024,
  p: 1,
  dkLen: 32,
};

const argon2Start = performance.now();
const derivedKey = argon2id(passwordBytes, salt, argon2Options);
const argon2Duration = performance.now() - argon2Start;

assert.ok(derivedKey.length > 0, "Argon2id should produce a non-empty key");

const sha256Start = performance.now();
const passwordHash = sha256(passwordBytes);
const sha256Duration = performance.now() - sha256Start;

assert.ok(passwordHash.length > 0 && passwordHash.length===32, "SHA-256 should produce a non-empty hash");

console.log("Argon2id (password-based KDF)");
console.log(`Execution time: ${argon2Duration.toFixed(2)} ms`);
console.log(`Output length: ${derivedKey.length} bytes`);
console.log(`Derived key: ${bytesToHex(derivedKey)}`);
console.log(`Random salt: ${bytesToHex(salt)}`);
console.log(
  `Parameters: t=${argon2Options.t}, m=${argon2Options.m} KiB, p=${argon2Options.p}`,
);
console.log();

console.log("SHA-256 (general-purpose hash)");
console.log(`Execution time: ${sha256Duration.toFixed(2)} ms`);
console.log(`Output length: ${passwordHash.length} bytes`);
console.log(`Hash: ${bytesToHex(passwordHash)}`);

console.log();
console.log("Assertions passed: both operations produced non-empty outputs.");
