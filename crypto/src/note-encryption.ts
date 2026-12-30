import { randomBytes } from 'node:crypto';
import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';

export interface EncryptedNote {
  nonce: Uint8Array;
  ciphertext: Uint8Array;
}

export function generateNoteKey(): Buffer {
  return randomBytes(32);
}

export function encryptNote(
  note: string,
  key: Uint8Array,
  aad?: Uint8Array,
): EncryptedNote {
  const nonce = randomBytes(24);
  const plaintextBytes = Buffer.from(note, 'utf8');
  const ciphertext = xchacha20poly1305(key, nonce, aad).encrypt(plaintextBytes);

  return { nonce, ciphertext };
}

export function decryptNote(
  encryptedNote: EncryptedNote,
  key: Uint8Array,
  aad?: Uint8Array,
): string {
  const plaintextBytes = xchacha20poly1305(
    key,
    encryptedNote.nonce,
    aad,
  ).decrypt(encryptedNote.ciphertext);

  return Buffer.from(plaintextBytes).toString('utf8');
}
