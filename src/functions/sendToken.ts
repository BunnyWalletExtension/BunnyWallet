import * as anchor from "@coral-xyz/anchor";
import {
  getAssociatedTokenAddress,
  createTransferInstruction,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { PublicKey } from "@solana/web3.js";

/**
 * @param provider 
 * @param mintAddress 
 * @param toPubkey 
 * @param amount 
 */
export async function transferSPLInstruction(
  provider: anchor.AnchorProvider,
  mintAddress: string,
  toPubkey: string,
  amount: number
) {
  try {
    const mint = new PublicKey(mintAddress);
    const sender = provider.wallet.publicKey;
    const receiver = new PublicKey(toPubkey);

    const fromTokenAccount = await getAssociatedTokenAddress(mint, sender);
    const toTokenAccount = await getAssociatedTokenAddress(mint, receiver);

    const ix = createTransferInstruction(
      fromTokenAccount,
      toTokenAccount,
      sender,
      amount,
      [],
      TOKEN_PROGRAM_ID
    );

    return ix;
  } catch (err: any) {
    console.log("Error transfer ix: ", err);
    return null;
  }
}
