import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { xchacha20poly1305 } from "@noble/ciphers/chacha.js";
import { bytesToHex, randomBytes } from "@noble/ciphers/utils.js";

const sampleNotePath = new URL("./sample-note.txt", import.meta.url);
const originalNote = await readFile(sampleNotePath, "utf8");
const plaintext = new TextEncoder().encode(originalNote);

console.log('plain text : ',plaintext);

// Generate a fresh secret key and nonce. This key is used for only one encryption.
const key = randomBytes(32);
const nonce = randomBytes(24);
const cipher = xchacha20poly1305(key, nonce);

// The ciphertext returned by this AEAD cipher includes its authentication tag.
const ciphertext = cipher.encrypt(plaintext);

console.log("Original note:", originalNote);
console.log("Nonce in raw bytes (public):",nonce);
console.log("Nonce (public):", bytesToHex(nonce));
console.log("Ciphertext (hex):", bytesToHex(ciphertext));

const decryptedNote = new TextDecoder().decode(cipher.decrypt(ciphertext));
console.log("Decrypted note:", decryptedNote);
assert.equal(
  decryptedNote,
  originalNote,
  "Decryption should recover the original note",
);
// plain_text -> encode -> encrypt -> cipher_text
// cipher_text -> decrypt -> decode -> plain text
console.log("Assertion passed: decryption matches the original note.");

// Tamper with one ciphertext byte in a copy; keep the valid ciphertext intact.
const modifiedCiphertext = Uint8Array.from(ciphertext);
modifiedCiphertext[0] ^= 0x01;

let authenticationFailed = false;

try {
  cipher.decrypt(modifiedCiphertext);
} catch (error) {
  // Noble reports an authentication-tag mismatch with this specific error.
  if (!(error instanceof Error) || error.message !== "invalid tag") {
    throw error;
  }

  authenticationFailed = true;
  console.log("Modified ciphertext rejected: authentication failed.");
}

assert.ok(
  authenticationFailed,
  "Modified ciphertext must fail authentication and not decrypt",
);
console.log("Assertion passed: modified ciphertext was rejected.");
