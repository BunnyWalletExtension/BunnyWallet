interface HashResult {
  hash: string;
  salt: number[];
}

export async function hashPassword(password: string, salt: Uint8Array | null = null): Promise<HashResult> {
  try {
    if (!salt) {
      salt = crypto.getRandomValues(new Uint8Array(16));
    }

    const saltBuf: ArrayBuffer = (salt.buffer as ArrayBuffer).slice(
      salt.byteOffset,
      salt.byteOffset + salt.byteLength
    );

    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);

    const key: CryptoKey = await crypto.subtle.importKey(
      "raw",
      passwordBuffer,
      { name: "PBKDF2" },
      false,
      ["deriveBits"]
    );

    const hash: ArrayBuffer = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: saltBuf,
        iterations: 100000,
        hash: "SHA-256",
      },
      key,
      256
    );

    const hashArray = Array.from(new Uint8Array(hash));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

    return { hash: hashHex, salt: Array.from(salt) };
  } catch (err: unknown) {
    console.error("Error hashing password:", err);
    throw err instanceof Error ? err : new Error("Unknown error in hashPassword");
  }
}

export async function verifyPassword(password: string, storedHash: string, storedSalt: number[]): Promise<boolean> {
  try {
    const salt = new Uint8Array(storedSalt);

    const { hash }: HashResult = await hashPassword(password, salt);

    return hash === storedHash;
  } catch (err: unknown) {
    console.error("Error verifying password:", err);
    throw err instanceof Error ? err : new Error("Unknown error in verifyPassword");
  }
}

// async function test() {
//     console.log(await verifyPassword('123', '76c9afd7eaf3e1fba4f46261aaac7b40f8dbb95aac531baf03c3c730bbef335b',
//         [24, 193, 173, 68, 183, 138, 161, 172, 52, 43, 208, 61, 75, 238, 168, 218]
//     ))
// }

// test();