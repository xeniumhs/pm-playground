import { bytesToHex } from '@noble/hashes/utils.js';
import {
  decryptNote,
  encryptNote,
  generateNoteKey,
} from './note-encryption.js';

const originalNote = 'My secret note';
const key = generateNoteKey();
const encryptedNote = encryptNote(originalNote, key);
const decryptedNote = decryptNote(encryptedNote, key);
const notesMatch = decryptedNote === originalNote;

if (!notesMatch) {
  throw new Error('Decrypted note does not match the original note.');
}

console.log(`Original note: ${originalNote}\n`);
console.log(`Encrypted ciphertext: ${bytesToHex(encryptedNote.ciphertext)}\n`);
console.log(`Decrypted note: ${decryptedNote}\n`);
console.log(`Original and decrypted notes match: ${notesMatch}\n`);

const modifiedCiphertext = Uint8Array.from(encryptedNote.ciphertext);
modifiedCiphertext[0] ^= 1;
console.log('Tampering test:');
console.log(`Modified ciphertext: ${bytesToHex(modifiedCiphertext)}\n`);

let tamperingDetected = false;
let tamperedDecryptionReturned = false;
try {
  decryptNote(
    { nonce: encryptedNote.nonce, ciphertext: modifiedCiphertext },
    key,
  );
  tamperedDecryptionReturned = true;
} catch (error) {
  if (!(error instanceof Error) || error.message !== 'invalid tag') {
    throw error;
  }
  tamperingDetected = true;
  console.log('Decryption failed: Authentication error');
}

console.log(`Tampering detected: ${tamperingDetected}`);
if (!tamperingDetected || tamperedDecryptionReturned) {
  throw new Error('Tampered ciphertext was not rejected.');
}
