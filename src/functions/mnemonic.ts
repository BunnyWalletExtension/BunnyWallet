import * as bip39 from "bip39";
import { Keypair } from "@solana/web3.js";
import { derivePath } from "ed25519-hd-key";

interface EncryptionResult {
  encrypted: number[];
  salt: number[];
  iv: number[];
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits", "deriveKey"]
  );

  const saltBuf: ArrayBuffer = (salt.buffer as ArrayBuffer).slice(
    salt.byteOffset,
    salt.byteOffset + salt.byteLength
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: saltBuf,
      iterations: 100000,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

export async function encryptSeed(seed: string, password: string): Promise<EncryptionResult> {
  const salt: Uint8Array = crypto.getRandomValues(new Uint8Array(16));
  const iv: Uint8Array = crypto.getRandomValues(new Uint8Array(12));
  const key: CryptoKey = await deriveKey(password, salt);

  const ivBuf: ArrayBuffer = (iv.buffer as ArrayBuffer).slice(
    iv.byteOffset,
    iv.byteOffset + iv.byteLength
  );

  const encrypted: ArrayBuffer = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: ivBuf,
    },
    key,
    new TextEncoder().encode(seed)
  );
  return {
    encrypted: Array.from(new Uint8Array(encrypted)),
    salt: Array.from(salt),
    iv: Array.from(iv),
  };
}

export async function decryptSeed(
  encryptedData: number[],
  salt: number[],
  iv: number[],
  password: string
): Promise<string> {
  try {
    const key: CryptoKey = await deriveKey(password, new Uint8Array(salt));
    const decrypted: ArrayBuffer = await crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: new Uint8Array(iv),
      },
      key,
      new Uint8Array(encryptedData)
    );
    return new TextDecoder().decode(decrypted);
  } catch (error: unknown) {
    console.log(error);
    throw new Error("Mật khẩu không đúng hoặc dữ liệu bị hỏng");
  }
}

export const getKeypairFromMnemonic = (mnemonic: string, derivationPath: string = "m/44'/501'/0'/0'"): Keypair => {
  const seed = bip39.mnemonicToSeedSync(mnemonic).toString("hex");
  const derivedSeed = derivePath(derivationPath, seed).key;
  return Keypair.fromSeed(derivedSeed.slice(0, 32));
};