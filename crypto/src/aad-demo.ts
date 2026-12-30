import { decryptNote, encryptNote } from "./encryption.ts";

const note = "This note belongs to note-1";
// AAD is authenticated but not encrypted; it binds ciphertext to its intended context.
const correctAad = new TextEncoder().encode("note-1");
const encrypted = encryptNote(note, correctAad);

if (decryptNote(encrypted, correctAad) !== note) {
  throw new Error("Decryption with the original AAD did not recover the note");
}

console.log('Decryption with AAD "note-1" succeeded.');

const wrongAad = new TextEncoder().encode("note-2");
let aadMismatchRejected = false;
try {
  decryptNote(encrypted, wrongAad);
} catch (error) {
  if (!(error instanceof Error) || error.message !== "invalid tag") {
    throw error;
  }
  aadMismatchRejected = true;
}

if (!aadMismatchRejected) {
  throw new Error("Decryption with mismatched AAD was not rejected");
}

console.log('Decryption with AAD "note-2" rejected by authentication.');
