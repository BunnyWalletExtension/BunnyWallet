import { Keypair } from "@solana/web3.js";
import bs58 from "bs58";
import { derivePath } from "ed25519-hd-key";
import * as bip39 from "bip39";

function keypairFromMnemonic(mnemonic: string, path = "m/44'/501'/0'/0'") {
  const seed = bip39.mnemonicToSeedSync(mnemonic);
  const derivedSeed = derivePath(path, seed.toString("hex")).key;
  return false;
}

function keypairFromPrivateKey(privateKey: string) {
  try {
    const secretKey = bs58.decode(privateKey);
    return Keypair.fromSecretKey(secretKey);
  } catch {
    const secretKey = Uint8Array.from(JSON.parse(privateKey));
    return Keypair.fromSecretKey(secretKey);
  }
}

export function getKeypairFromPrivateKeyOrMnemonic(words: string) {
  if (words.search(' ') === -1) return keypairFromPrivateKey(words);
  return keypairFromMnemonic(words);
}

const keypair: any = getKeypairFromPrivateKeyOrMnemonic(
  "64qAiXaJVvXjcaLPXqtk3Lh4mTpsxCnPQWfX821BzuZbbsnXm4va5sNAq7no7URaHAApt8EaNFFGpNBLNuz7sPw9"
)

console.log(keypair.publicKey.toString())
