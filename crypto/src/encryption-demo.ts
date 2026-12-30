import { decryptNote, encryptNote } from "./encryption.ts";

const note = "My encrypted note";
const encrypted = encryptNote(note);
const decrypted = decryptNote(encrypted);

if (decrypted !== note) {
  throw new Error("Decrypted note does not match the original");
}

console.log(`Decrypted note: ${decrypted}`);

const tamperedCiphertext = encrypted.ciphertext.slice();
tamperedCiphertext[0] ^= 1;

let tamperingRejected = false;
try {
  decryptNote({ ...encrypted, ciphertext: tamperedCiphertext });
} catch (error) {
  if (!(error instanceof Error) || error.message !== "invalid tag") {
    throw error;
  }
  tamperingRejected = true;
}

if (!tamperingRejected) {
  throw new Error("Tampered ciphertext was not rejected");
}

console.log("Tampered ciphertext rejected by authentication.");
