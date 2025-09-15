import { useState } from "react";
import { mnemonicToSeed } from "bip39";
import { Wallet, HDNodeWallet, parseEther, JsonRpcProvider } from "ethers";

type ETHWalletProps = {
    mnemonic: string;
}

interface WalletDetails {
    address: string;
    balance: string;
    wallet: Wallet;
}

export const EthWallet = ({mnemonic}: ETHWalletProps) => {
    const [currentIndex, setCurrentIndex] = useState<number>(0);
    const [wallets, setWallets] = useState<WalletDetails[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [selectedWallet, setSelectedWallet] = useState<number | null>(null);
    const [recipient, setRecipient] = useState<string>("");
    const [amount, setAmount] = useState<string>("");
    const [sending, setSending] = useState<boolean>(false);
    
    const provider = new JsonRpcProvider("https://eth-sepolia.g.alchemy.com/v2/YOUR-API-KEY");

    const generateWallet = async () => {
        try {
            setLoading(true);
            const seed = await mnemonicToSeed(mnemonic);
            const derivationPath = `m/44'/60'/${currentIndex}'/0'`;
            const hdNode = HDNodeWallet.fromSeed(seed);
            const child = hdNode.derivePath(derivationPath);
            const privateKey = child.privateKey;
            const wallet = new Wallet(privateKey, provider);
            const balance = await provider.getBalance(wallet.address);
            
            setCurrentIndex(currentIndex + 1);
            setWallets([...wallets, {
                address: wallet.address,
                balance: (Number(balance) / 1e18).toFixed(4),
                wallet
            }]);
        } catch (error: unknown) {
            window.alert("Error generating wallet: " + ((error as Error)?.message || "Unknown error occurred"));
        } finally {
            setLoading(false);
        }
    };

    const sendTransaction = async (walletIndex: number) => {
        if (!recipient || !amount) {
            window.alert("Please fill in both recipient address and amount");
            return;
        }

        try {
            setSending(true);
            const wallet = wallets[walletIndex].wallet;
            const tx = await wallet.sendTransaction({
                to: recipient,
                value: parseEther(amount),
            });

            window.alert(`Transaction sent! Hash: ${tx.hash}`);

            // Wait for transaction and update balance
            await tx.wait();
            const newBalance = await provider.getBalance(wallet.address);
            const updatedWallets = [...wallets];
            updatedWallets[walletIndex].balance = (Number(newBalance) / 1e18).toFixed(4);
            setWallets(updatedWallets);
            
            // Reset form
            setRecipient("");
            setAmount("");
        } catch (error: unknown) {
            window.alert("Transaction failed: " + ((error as Error)?.message || "Unknown error occurred"));
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="wallet-container">
            <div className="wallet-actions">
                <button
                    className={`generate-btn ${loading ? 'loading' : ''}`}
                    onClick={generateWallet}
                    disabled={!mnemonic || loading}
                >
                    {loading ? (
                        <>
                            <span className="loading-spinner"></span>
                            Generating...
                        </>
                    ) : "Generate ETH Wallet"}
                </button>
            </div>

            <div className="wallet-list">
                {wallets.length > 0 && wallets.map((wallet, index) => (
                    <div
                        key={wallet.address}
                        className="wallet-card"
                    >
                        <h3 className="wallet-title">Ethereum Wallet {index + 1}</h3>
                        
                        <div className="address-row">
                            <span className="address-label">Address</span>
                            <div className="address-value">
                                {wallet.address}
                                <button
                                    className="copy-btn"
                                    onClick={() => {
                                        navigator.clipboard.writeText(wallet.address);
                                        window.alert("Address copied!");
                                    }}
                                >
                                    📋
                                </button>
                            </div>
                        </div>
                        
                        <div className="balance-row">
                            <span className="balance-label">Balance</span>
                            <div className="balance-value">{wallet.balance} ETH</div>
                        </div>

                        {selectedWallet === index ? (
                            <div className="transaction-form">
                                <div className="form-group">
                                    <label className="form-label">Recipient Address</label>
                                    <input
                                        className="form-input"
                                        value={recipient}
                                        onChange={(e) => setRecipient(e.target.value)}
                                        placeholder="0x..."
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Amount (ETH)</label>
                                    <input
                                        className="form-input"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        type="number"
                                        step="0.0001"
                                        placeholder="0.0"
                                    />
                                </div>
                                <div className="button-group">
                                    <button
                                        className={`send-btn ${sending ? 'loading' : ''}`}
                                        onClick={() => sendTransaction(index)}
                                        disabled={sending}
                                    >
                                        {sending ? (
                                            <>
                                                <span className="loading-spinner"></span>
                                                Sending...
                                            </>
                                        ) : "Send"}
                                    </button>
                                    <button
                                        className="cancel-btn"
                                        onClick={() => setSelectedWallet(null)}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                className="send-btn"
                                onClick={() => setSelectedWallet(index)}
                            >
                                Send ETH
                            </button>
                        )}
                    </div>
                ))}
            </div>
            {wallets.length === 0 && !loading && (
                <div className="no-wallets">
                    No wallets generated yet. Click the button above to create one.
                </div>
            )}
        </div>
    )
}

