import { generateMnemonic } from "bip39";
import { useState } from "react"
import { SolanaWallet } from "./GenerateSolanaWallet";
import { EthWallet } from "./GenerateEthereumWallet";
import '../styles/wallet.css';

const CreateMnemonic = () => {
    const [mnemonic, setMneomic] = useState('');

    const mnemonicGenerator = () => {
        const value = generateMnemonic();
        setMneomic(value);
    }

    return (
        <div className="wallet-container">
            <div className="mnemonic-section">
                <input 
                    className="mnemonic-input"
                    value={mnemonic} 
                    readOnly
                    placeholder="Generate a mnemonic phrase to start..."
                />
                <button 
                    className="generate-btn" 
                    onClick={mnemonicGenerator}
                >
                    Generate Mnemonic
                </button>
            </div>

            {mnemonic && (
                <div>
                    <div className="wallet-section">
                        <h2 className="wallet-title">Ethereum Wallet</h2>
                        <EthWallet mnemonic={mnemonic} />
                    </div>
                    
                    <div className="wallet-section">
                        <h2 className="wallet-title">Solana Wallet</h2>
                        <SolanaWallet mnemonic={mnemonic} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default CreateMnemonic;