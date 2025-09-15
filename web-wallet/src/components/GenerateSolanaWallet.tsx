import { useState } from "react";
import { mnemonicToSeed } from "bip39";
import { derivePath } from "ed25519-hd-key";
import { Keypair, PublicKey } from "@solana/web3.js";
import nacl from "tweetnacl";

type SolanaWalletProps = {
  mnemonic: string;
};

export function SolanaWallet({ mnemonic }: SolanaWalletProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [publicKeys, setPublicKeys] = useState<PublicKey[]>([]);

  const addWallet = async (): Promise<void> => {
    // 1. Convert mnemonic to seed (async)
    const seed = await mnemonicToSeed(mnemonic);

    // 2. Build derivation path
    const path = `m/44'/501'/${currentIndex}'/0'`;

    // 3. Derive a child key from the seed
    const derivedSeed = derivePath(path, seed.toString("hex")).key;

    // 4. Create a keypair
    const secret = nacl.sign.keyPair.fromSeed(derivedSeed).secretKey;
    const keypair = Keypair.fromSecretKey(secret);

    // 5. Save public key and update index
    setCurrentIndex((prev) => prev + 1);
    setPublicKeys((prev) => [...prev, keypair.publicKey]);
  };

  return (
    <div>
      <button disabled={!mnemonic} onClick={addWallet}>Add SOL wallet</button>

      {publicKeys.map((p, i) => (
        <div key={i}>{p.toBase58()}</div>
      ))}
    </div>
  );
}
