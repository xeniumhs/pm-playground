import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { xchacha20poly1305 } from "@noble/ciphers/chacha.js";
import { bytesToHex, randomBytes } from "@noble/ciphers/utils.js";

const sampleNotePath = new URL("./sample-note.txt", import.meta.url);
const originalNote = await readFile(sampleNotePath, "utf8");
const encoder = new TextEncoder();
const plaintext = encoder.encode(originalNote);

// Use a fresh key and nonce. This key is used for only one encryption.
const key = randomBytes(32);
const nonce = randomBytes(24);

// AAD is authenticated but stays readable and is not included in the ciphertext.
const noteId = "note-1";
const associatedData = encoder.encode(noteId);
const cipher = xchacha20poly1305(key, nonce, associatedData);
const ciphertext = cipher.encrypt(plaintext);

console.log("Plaintext note:", originalNote);
console.log("AAD (authenticated, not encrypted):", noteId);
console.log("Nonce (public):", bytesToHex(nonce));
console.log("Ciphertext (hex):", bytesToHex(ciphertext));

const decryptedNote = new TextDecoder().decode(cipher.decrypt(ciphertext));
assert.equal(
  decryptedNote,
  originalNote,
  "Decryption with the original AAD should recover the note",
);
console.log("Assertion passed: note-1 successfully decrypts the note.");

// The same ciphertext and key do not authenticate under a different note ID.
const wrongNoteId = "note-2";
const wrongAssociatedData = encoder.encode(wrongNoteId);
const wrongContextCipher = xchacha20poly1305(
  key,
  nonce,
  wrongAssociatedData,
);

let authenticationFailed = false;

try {
  wrongContextCipher.decrypt(ciphertext);
} catch (error) {
  // Treat only Noble's authentication-tag error as the expected result.
  if (!(error instanceof Error) || error.message !== "invalid tag") {
    throw error;
  }

  authenticationFailed = true;
  console.log("Decryption with note-2 failed: authentication rejected the AAD.");
}

assert.ok(
  authenticationFailed,
  "Decryption with different AAD must fail authentication",
);
console.log("Assertion passed: note-2 cannot decrypt the note.");
