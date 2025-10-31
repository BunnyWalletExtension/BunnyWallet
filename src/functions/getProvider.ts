import { Connection, Keypair, clusterApiUrl } from "@solana/web3.js";
import { AnchorProvider } from "@coral-xyz/anchor";
import * as bip39 from "bip39";
import { derivePath } from "ed25519-hd-key";
import nacl from "tweetnacl";
import { Wallet } from "./Wallet";
import bs58 from "bs58";

function keypairFromMnemonic(mnemonic: string, path = "m/44'/501'/0'/0'") {
  const seed = bip39.mnemonicToSeedSync(mnemonic);
  const derivedSeed = derivePath(path, seed.toString("hex")).key;
  return Keypair.fromSecretKey(nacl.sign.keyPair.fromSeed(derivedSeed).secretKey);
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

export function createAnchorProvider(words: string, rpc: string) {
  const keypair: Keypair = getKeypairFromPrivateKeyOrMnemonic(words);
  const connection = new Connection(rpc, "confirmed");
  const wallet = new Wallet(keypair);

  return new AnchorProvider(connection, wallet, {
    commitment: "confirmed",
  });
}
