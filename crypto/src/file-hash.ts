import { readFile } from 'node:fs/promises';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';

export function hashBytesSha256(fileBytes: Uint8Array): Uint8Array {
  return sha256(fileBytes);
}

export async function hashFileSha256(filePath: string | URL): Promise<string> {
  const fileBytes = await readFile(filePath);
  return bytesToHex(hashBytesSha256(fileBytes));
}
