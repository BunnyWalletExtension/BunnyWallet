import {
  Connection,
  PublicKey
} from "@solana/web3.js";
import {
  getAssociatedTokenAddress,
  getAccount,
  // getOrCreateAssociatedTokenAccount
} from "@solana/spl-token";
// import { useSelector } from "react-redux";
// import * as func from '../functions/index'

const symbolToAddress: any = {
  "https://api.devnet.solana.com": {
    SOL: "native",
    USDC: "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU",
    USDT: "EJwZgeZrdC8TXTQbQBoL6bfuAnFUUy1PVCMB4DYPzVaS",
  },
  "https://kecks-bombe-cams.txtx.network:8899/": {
    SOL: "native",
    USDC: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
    USDT: "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB",
  }
}

export async function getTokenBalance(symbol: string, walletAddress: string, rpc: string) {
  console.log("getTokenBalance", symbol, walletAddress, rpc);

  // const wallets = useSelector((state: any) => state.wallets.value);
  // const indexWallet = useSelector((state: any) => state.wallets.indexWallet);
  // const passwordCipher = useSelector((state: any) => state.password.ciphertext);

  try {
    // const currentWallet = wallets[indexWallet];
    // const seedPhrase = await func.decryptSeed(currentWallet.mnemonic.encrypted, currentWallet.mnemonic.salt, currentWallet.mnemonic.iv, passwordCipher);
    // const provider = func.createAnchorProvider(seedPhrase, rpc);

    const connection = new Connection(rpc, 'confirmed');

    const owner = new PublicKey(walletAddress);

    const address_mint = symbolToAddress[rpc][symbol];

    if (address_mint === "native") {
      const lamports = await connection.getBalance(owner);

      const sol = lamports / 1e9;
      console.log(`Balance SOL: ${sol}`);
      return sol;
    }

    const MINT = new PublicKey(address_mint);

    const ata = await getAssociatedTokenAddress(MINT, owner, true);

    const accountInfo = await getAccount(connection, ata);

    const balance = Number(accountInfo.amount) / 10 ** 6;

    console.log(`Balance ${symbol}: ${balance}`);
    return balance;
  } catch (err) {
    console.log(`Get ${symbol} balance error: `, err);
    return 0;
  }
}

// getTokenBalance("USDC", "9TAgkYtubwrDEPxipPgw7uxY6MtZNbDFtwG1r64Cm9wZ");
