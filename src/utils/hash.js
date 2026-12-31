import argon2 from "argon2";

export async function hashSecret(value) {
  return argon2.hash(value, { type: argon2.argon2id });
}

export async function verifySecret(hash, value) {
  try {
    return await argon2.verify(hash, value);
  } catch {
    return false;
  }
}
