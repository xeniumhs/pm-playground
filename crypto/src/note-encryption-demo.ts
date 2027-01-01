import {
  decryptNote,
  encryptNote,
  generateNoteKey,
} from './note-encryption.js';

const originalNote = 'My private note';
const key = generateNoteKey();
const correctAad = Buffer.from('note-1', 'utf8');
const incorrectAad = Buffer.from('note-2', 'utf8');
const encryptedNote = encryptNote(originalNote, key, correctAad);
const decryptedNote = decryptNote(encryptedNote, key, correctAad);
const authenticationSuccessful = decryptedNote === originalNote;

if (!authenticationSuccessful) {
  throw new Error('Decrypted note does not match the original note.');
}

console.log(`Original note: ${originalNote}\n`);
console.log(`Encryption AAD: ${correctAad.toString('utf8')}\n`);
console.log('Decryption using correct AAD:');
console.log(`Decrypted note: ${decryptedNote}`);
console.log(`Authentication successful: ${authenticationSuccessful}`);

let aadMismatchDetected = false;
try {
  decryptNote(encryptedNote, key, incorrectAad);
} catch (error) {
  if (!(error instanceof Error) || error.message !== 'invalid tag') {
    throw error;
  }
  aadMismatchDetected = true;
  console.log('\nDecryption using incorrect AAD:');
  console.log('Decryption failed: Authentication error');
}

console.log(`AAD mismatch detected: ${aadMismatchDetected}`);
if (!aadMismatchDetected) {
  throw new Error('Decryption unexpectedly succeeded with incorrect AAD.');
}
