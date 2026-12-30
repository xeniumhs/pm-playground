import { randomBytes } from "node:crypto";
import { xchacha20poly1305 } from "@noble/ciphers/chacha.js";

export interface EncryptedNote {
  key: Uint8Array;
  nonce: Uint8Array;
  ciphertext: Uint8Array;
}

export function encryptNote(
  note: string,
  aad?: Uint8Array,
): EncryptedNote {
  const key = randomBytes(32);
  const nonce = randomBytes(24);
  const plaintext = new TextEncoder().encode(note);
  const ciphertext = xchacha20poly1305(key, nonce, aad).encrypt(plaintext);

  return { key, nonce, ciphertext };
}

export function decryptNote(
  encrypted: EncryptedNote,
  aad?: Uint8Array,
): string {
  const plaintext = xchacha20poly1305(
    encrypted.key,
    encrypted.nonce,
    aad,
  ).decrypt(encrypted.ciphertext);

  return new TextDecoder().decode(plaintext);
}
