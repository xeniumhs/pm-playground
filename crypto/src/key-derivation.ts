import { argon2idAsync } from "@noble/hashes/argon2.js";

export async function derivePasswordKey(
  password: string,
  salt: Uint8Array,
): Promise<Uint8Array> {
  const passwordBytes = new TextEncoder().encode(password);

  return argon2idAsync(passwordBytes, salt, {
    t: 3,
    m: 65_536, // Argon2's memory cost is measured in KiB.
    p: 1,
    dkLen: 32,
  });
}
