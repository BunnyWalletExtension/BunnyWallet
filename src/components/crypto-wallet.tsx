import "./styles/crypto-wallet.css";
import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Checkbox } from "./ui/checkbox";
import { Bell, Settings, Wallet, Clock, Search, Star, Copy, Zap, Coins, Gift, ArrowUpDown, ClipboardCopy, CopyCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { availableProtocols, chains, cryptoAssets, earningTokens, notifications, regularWalletAssets, swapTokens, symbolToAdress, walletTypes } from "../config/const";
import SwapContent from "./swap-content";
import AssetsContent from "./assets-content";
import SendContent from "./send-content";
import ReceiveContent from "./receive-content";
import EarnContent from "./earn-content";
import AirdropsContent from "./airdrops-content";
import SettingsContent from "./settings-content";
import ActivityContent from "./activity-content";
import LoginContent from "./login-content";

import { useSelector } from "react-redux";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { changePasswordCiphertext } from "../redux/slices/passwordSlice";
import { addBankSmartWallet, addPubKey, addSmartWallet, changeIndexWallet, changeWallets } from "../redux/slices/walletsSlice";
import { changeShowTxs } from "../redux/slices/txsSlice";
import * as func from "../functions/index";
import { Connection, PublicKey } from "@solana/web3.js";
import AddWalletContent from "./add-wallet-content";
import WalletManagement from "./wallet-management";
import { changeCurrentChain } from "../redux/slices/chainSlice";
import { BN } from "bn.js";
import { getOrCreateAssociatedTokenAccount } from "@solana/spl-token";

const listAllowBottomBar = ["assets", "send", "receive", "earn", "airdrops", "swap", "activity", "settings"];

export function CryptoWallet() {
	const [activeTab, setActiveTab] = useState("login");

	const [fromToken, setFromToken] = useState(swapTokens[0]);
	const [toToken, setToToken] = useState(swapTokens[2]);
	const [swapAmount, setSwapAmount] = useState("");
	const [swapSlippage, setSwapSlippage] = useState("0.5");
	const [sendToAnotherWallet, setSendToAnotherWallet] = useState(false);
	const [isFromTokenModalOpen, setIsFromTokenModalOpen] = useState(false);
	const [isToTokenModalOpen, setIsToTokenModalOpen] = useState(false);
	const [hideBalance, setHideBalance] = useState(true);
	const [sendAmount, setSendAmount] = useState("");
	const [sendAddress, setSendAddress] = useState("");
	const [selectedChain, setSelectedChain] = useState(chains[0]);
	const [isChainModalOpen, setIsChainModalOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedWalletType, setSelectedWalletType] = useState(walletTypes[0]);
	const [isWalletTypeModalOpen, setIsWalletTypeModalOpen] = useState(false);
	const [isProEarn, setIsProEarn] = useState(false);
	const [selectedToken, setSelectedToken] = useState(null);
	const [isProtocolModalOpen, setIsProtocolModalOpen] = useState(false);
	const [selectedEarnType, setSelectedEarnType] = useState("lending");
	const [isProtocolChangeModalOpen, setIsProtocolChangeModalOpen] = useState(false);
	const [pendingProtocol, setPendingProtocol] = useState(null);
	const [selectedAirdrop, setSelectedAirdrop] = useState(null);
	const [isAirdropModalOpen, setIsAirdropModalOpen] = useState(false);
	const [airdropFilter, setAirdropFilter] = useState("all");
	const [activityFilter, setActivityFilter] = useState("all");
	const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
	const [notificationFilter, setNotificationFilter] = useState("all");
	const [isAddTokenModalOpen, setIsAddTokenModalOpen] = useState(false);
	const [selectedAssetToAdd, setSelectedAssetToAdd] = useState(null);
	const [isSmartWalletRequiredModalOpen, setIsSmartWalletRequiredModalOpen] = useState(false);
	const [hasDepositedToSmartWallet, setHasDepositedToSmartWallet] = useState(false);
	const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
	const [selectedAssetsToDeposit, setSelectedAssetsToDeposit] = useState<string[]>([]);
	const [depositedAssetIds, setDepositedAssetIds] = useState<string[]>([]);
	const [copiedAddress, setCopiedAddress] = useState("");
	const [initializedSW, setInitializedSW] = useState(false);
	const [totalTokenValue, setTotalTokenValue] = useState<string | null>(null);

	const stateValues = {
		activeTab,
		fromToken,
		toToken,
		swapAmount,
		swapSlippage,
		sendToAnotherWallet,
		isFromTokenModalOpen,
		isToTokenModalOpen,
		hideBalance,
		sendAmount,
		sendAddress,
		selectedChain,
		isChainModalOpen,
		searchQuery,
		selectedWalletType,
		isWalletTypeModalOpen,
		isProEarn,
		selectedToken,
		isProtocolModalOpen,
		selectedEarnType,
		isProtocolChangeModalOpen,
		pendingProtocol,
		selectedAirdrop,
		isAirdropModalOpen,
		airdropFilter,
		activityFilter,
		isNotificationModalOpen,
		notificationFilter,
		isAddTokenModalOpen,
		selectedAssetToAdd,
		isSmartWalletRequiredModalOpen,
		hasDepositedToSmartWallet,
		isDepositModalOpen,
		selectedAssetsToDeposit,
		depositedAssetIds,
		copiedAddress,
		initializedSW,
		totalTokenValue,
	};

	const stateSetters = {
		setActiveTab,
		setFromToken,
		setToToken,
		setSwapAmount,
		setSwapSlippage,
		setSendToAnotherWallet,
		setIsFromTokenModalOpen,
		setIsToTokenModalOpen,
		setHideBalance,
		setSendAmount,
		setSendAddress,
		setSelectedChain,
		setIsChainModalOpen,
		setSearchQuery,
		setSelectedWalletType,
		setIsWalletTypeModalOpen,
		setIsProEarn,
		setSelectedToken,
		setIsProtocolModalOpen,
		setSelectedEarnType,
		setIsProtocolChangeModalOpen,
		setPendingProtocol,
		setSelectedAirdrop,
		setIsAirdropModalOpen,
		setAirdropFilter,
		setActivityFilter,
		setIsNotificationModalOpen,
		setNotificationFilter,
		setIsAddTokenModalOpen,
		setSelectedAssetToAdd,
		setIsSmartWalletRequiredModalOpen,
		setHasDepositedToSmartWallet,
		setIsDepositModalOpen,
		setSelectedAssetsToDeposit,
		setDepositedAssetIds,
		setCopiedAddress,
		setInitializedSW,
		setTotalTokenValue,
	};

	const passwordCipher = useSelector((state: any) => state.password.ciphertext);
	const currChain = useSelector((state: any) => state.chain.curr);
	const indexWallet = useSelector((state: any) => state.wallets.indexWallet);
	const wallets = useSelector((state: any) => state.wallets.value);
	const pubKeys = useSelector((state: any) => state.wallets.pubKeys);
	const smartWallets = useSelector((state: any) => state.wallets.smartWallets);
	const rpc = useSelector((state: any) => state.chain.rpc);
	const tokenAmounts = useSelector((state: any) => state.tokens.amounts);
	const tokenValues = useSelector((state: any) => state.tokens.values);

	const dispatch = useDispatch();

	useEffect(() => {
		chrome.runtime.onMessage.addListener((message) => {
			if (message.type === "SHOW_TRANSACTION") {
				dispatch(changeShowTxs(true));
			}
		});

		chrome.storage.local.get(["timeLogIn", "passwordCipher", "wallets", "indexWallet"], (result) => {
			if (result.passwordCipher) {
				dispatch(changePasswordCiphertext(result.passwordCipher));
			}
			if (result.wallets) {
				dispatch(changeWallets(result.wallets));
			}
			if (result.indexWallet !== undefined) {
				dispatch(changeIndexWallet(result.indexWallet));
			} else {
				if (result.wallets && result.wallets.length > 0) {
					dispatch(changeIndexWallet(0));
				}
			}
			if (result.timeLogIn) {
				const diff = Number(new Date(Date.now())) - Number(new Date(result.timeLogIn));
				if (diff > 1000 * 60 * 60 * 24) {
					chrome.storage.local.remove(["passwordCipher", "timeLogIn"], () => {});
					dispatch(changePasswordCiphertext(""));
					setActiveTab("login-page");
				}
			}
		});
	}, []);

	useEffect(() => {
		if (activeTab !== "login" && activeTab !== "add-wallet" && indexWallet === -1) {
			setActiveTab("add-wallet");
		}
	}, [activeTab, indexWallet]);

	useEffect(() => {
		if (passwordCipher !== "") {
			if (indexWallet !== -1) {
				setActiveTab("assets");
			} else {
				setActiveTab("add-wallet");
			}
		}
	}, [passwordCipher, indexWallet]);

	useEffect(() => {
		if (passwordCipher === "" || wallets.length === 0) return;

		wallets.map(async (currentWallet: any) => {
			const seedPhrase = await func.decryptSeed(currentWallet.mnemonic.encrypted, currentWallet.mnemonic.salt, currentWallet.mnemonic.iv, passwordCipher);

			console.log("Seed Phrase:", seedPhrase);
			const pubKey = func.getKeypairFromPrivateKeyOrMnemonic(seedPhrase).publicKey.toString();
			dispatch(addPubKey(pubKey));

			const smart_wallet = func.SOLANA_LENDING_ACCOUNTS.smartWalletPda(new PublicKey(pubKey)).toString();
			const bank_smart_wallet = func.SOLANA_LENDING_ACCOUNTS.bankSmartWalletPda(new PublicKey(pubKey)).toString();
			dispatch(addSmartWallet(smart_wallet));
			dispatch(addBankSmartWallet(bank_smart_wallet));
			console.log(`Smart wallet of ${pubKey}: `, smart_wallet);
			console.log(`Bank smart wallet of ${pubKey}: `, bank_smart_wallet);
		});
	}, [wallets, passwordCipher]);

	useEffect(() => {
		if (indexWallet >= smartWallets.length) return;
		const checkSW = async () => {
			try {
				setInitializedSW(await checkAccountInitialized(smartWallets[indexWallet]));
			} catch (err: any) {}
		};
		checkSW();
	}, [smartWallets, indexWallet]);

	useEffect(() => {
		setSelectedWalletType(walletTypes[0]);
	}, [indexWallet]);

	const checkAccountInitialized = async (address: string) => {
		const connection = new Connection(rpc);
		const pubkey = new PublicKey(address);

		const info = await connection.getAccountInfo(pubkey);

		if (info === null) {
			console.log(`${address} is not initialized`);
			return false;
		} else {
			console.log(`${address} is initialized`);
			return true;
		}
	};

	const handleCreateSmartWallet = async () => {
		try {
			const currentWallet = wallets[indexWallet];
			const seedPhrase = await func.decryptSeed(currentWallet.mnemonic.encrypted, currentWallet.mnemonic.salt, currentWallet.mnemonic.iv, passwordCipher);
			const solanaLendingProgram = func.SOLANA_LENDING_PROGRAM(func.createAnchorProvider(seedPhrase, rpc));
			const result = await solanaLendingProgram.initSmartWallet().rpc();
			console.log("Init smart wallet: ", result);

			setInitializedSW(true);
			const smartWalletType = walletTypes.find((w) => w.id === "smart");
			if (smartWalletType) {
				setSelectedWalletType(smartWalletType);
			}
		} catch (err: any) {
			console.log("Error init smart wallet: ", err);
		}
		setIsSmartWalletRequiredModalOpen(false);
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat("vi-VN", {
			style: "currency",
			currency: "USD",
		}).format(amount);
	};

	const formatCrypto = (amount: number, decimals = 4) => {
		return amount.toFixed(decimals);
	};

	const filteredChains = chains.filter((chain) => chain.name.toLowerCase().includes(searchQuery.toLowerCase()));

	const handleChainSelect = (chain: any) => {
		setSelectedChain(chain);
		dispatch(changeCurrentChain(chain.name));
	};

	const handleWalletTypeSelect = async (walletType: any) => {
		if (walletType.id === "smart" && !initializedSW) {
			setIsSmartWalletRequiredModalOpen(true);
			return;
		}

		setSelectedWalletType(walletType);
		setIsWalletTypeModalOpen(false);

		if (walletType.id === "regular") {
			setHasDepositedToSmartWallet(false);
			setDepositedAssetIds([]);
		}
	};

	const handleProtocolSelect = (protocol: any) => {
		if (selectedToken?.currentProtocol && selectedToken.currentProtocol !== protocol.id) {
			// Token is already earning in a different protocol, show confirmation
			setPendingProtocol(protocol);
			setIsProtocolChangeModalOpen(true);
			setIsProtocolModalOpen(false);
		} else {
			// Direct protocol selection
			console.log(`Selected protocol ${protocol.name} for token ${selectedToken?.symbol}`);

			// Update the token with the selected protocol
			if (selectedToken) {
				const tokenIndex = earningTokens.findIndex((t) => t.id === selectedToken.id);
				if (tokenIndex !== -1) {
					earningTokens[tokenIndex].currentProtocol = protocol.id;
					earningTokens[tokenIndex].apy = protocol.apy;
					// Calculate estimated monthly earning based on balance and APY
					const monthlyEarning = ((earningTokens[tokenIndex].amount * parseFloat(protocol.apy)) / 100 / 12).toFixed(2);
					earningTokens[tokenIndex].earning = monthlyEarning;
				}
			}

			setIsProtocolModalOpen(false);
			setSelectedToken(null);
		}
	};

	const confirmProtocolChange = async () => {
		console.log(`Switching from ${selectedToken?.currentProtocol} to ${pendingProtocol.name} for token ${selectedToken?.symbol}`);

		// Update the token with the new protocol
		if (selectedToken && pendingProtocol) {
			const tokenIndex = earningTokens.findIndex((t) => t.id === selectedToken.id);
			if (tokenIndex !== -1) {
				try {
					const currWallet = wallets[indexWallet];
					const seedPhrase = await func.decryptSeed(currWallet.mnemonic.encrypted, currWallet.mnemonic.salt, currWallet.mnemonic.iv, passwordCipher);
					const provider = func.createAnchorProvider(seedPhrase, rpc);
					const solanaLendingProgram = func.SOLANA_LENDING_PROGRAM(provider);
					const user = provider.publicKey;
					const tokenMint = new PublicKey(symbolToAdress[currChain][selectedToken.symbol]);
					const amount = new BN(1_000_000);

					let w_tx: any;
					if (selectedToken.currentProtocol === "jupiter") {
						w_tx = (await solanaLendingProgram.withdrawFromJupiter(user, tokenMint, amount)).rpc();
					} else if (selectedToken.currentProtocol === "save") {
						w_tx = await solanaLendingProgram.withdrawFromSave(user, tokenMint, amount).rpc();
					} else if (selectedToken.currentProtocol === "wasabi") {
					}
					console.log("W_tx: ", w_tx);

					let d_tx: any;
					if (pendingProtocol.id === "jupiter") {
						d_tx = (await solanaLendingProgram.depositToJupiter(user, tokenMint, amount)).rpc();
					} else if (pendingProtocol.id === "save") {
						d_tx = await solanaLendingProgram.depositToSave(user, tokenMint, amount).rpc();
					} else if (pendingProtocol.id === "wasabi") {
					}
					console.log("D_tx: ", d_tx);

					earningTokens[tokenIndex].currentProtocol = pendingProtocol.id;
					earningTokens[tokenIndex].apy = pendingProtocol.apy;
					const monthlyEarning = ((earningTokens[tokenIndex].amount * parseFloat(pendingProtocol.apy)) / 100 / 12).toFixed(2);
					earningTokens[tokenIndex].earning = monthlyEarning;
				} catch (err: any) {
					console.log(`Error when DW: `, selectedToken.symbol, selectedToken.currentProtocol, pendingProtocol.id, err);
				}
			}
		}

		setIsProtocolChangeModalOpen(false);
		setPendingProtocol(null);
		setSelectedToken(null);
	};

	const cancelProtocolChange = () => {
		setIsProtocolChangeModalOpen(false);
		setPendingProtocol(null);
		setSelectedToken(null);
	};

	// Get current protocol info for a token
	const getCurrentProtocol = (token: any) => {
		if (!token || !token.currentProtocol) return null;
		return availableProtocols.find((p) => p.id === token.currentProtocol);
	};

	const joinAirdrop = () => {
		console.log(`Joining airdrop: ${selectedAirdrop?.title}`);
		setIsAirdropModalOpen(false);
		setSelectedAirdrop(null);
	};

	// Filter notifications
	const filteredNotifications = notifications.filter((notification) => {
		if (notificationFilter === "all") return true;
		if (notificationFilter === "unread") return !notification.isRead;
		return notification.type === notificationFilter;
	});

	// Handle notification actions
	const handleNotificationAction = (notification: any) => {
		console.log(`Action: ${notification.action} for ${notification.title}`);
		if (notification.action === "claim") {
			// Handle airdrop claim
			console.log(`Claiming ${notification.amount}`);
		}
		// Mark as read
		notification.isRead = true;
	};

	const markAllAsRead = () => {
		notifications.forEach((n) => (n.isRead = true));
	};

	const handleAssetSelectForEarn = (asset: any) => {
		setSelectedAssetToAdd(asset);
		setIsAddTokenModalOpen(false);

		// Create a new earning token from the selected asset
		const newToken = {
			id: `${asset.id}-earning`,
			name: asset.name,
			symbol: asset.symbol,
			amount: asset.balance,
			apy: "0",
			earning: "0",
			icon: asset.icon,
			color: "from-gray-500 to-gray-600",
			currentProtocol: null,
		};

		// Add to earning tokens if not already exists
		const existingIndex = earningTokens.findIndex((t) => t.symbol === asset.symbol);
		if (existingIndex === -1) {
			earningTokens.push(newToken as any);
		}

		// Open protocol selection for the new token
		setSelectedToken(newToken);
		setIsProtocolModalOpen(true);
	};

	// Get available assets that can be added to earn (not already earning)
	const getAvailableAssetsForEarn = () => {
		return cryptoAssets.filter((asset) => {
			return !earningTokens.some((token) => token.symbol === asset.symbol);
		});
	};

	const checkSmartWalletRequired = async (tab: string) => {
		if ((tab === "earn" || tab === "airdrops") && !initializedSW) {
			setIsSmartWalletRequiredModalOpen(true);
			return false;
		}
		return true;
	};

	const handleTabChange = async (tab: string) => {
		if (await checkSmartWalletRequired(tab)) {
			setActiveTab(tab);
		}
	};

	const handleTokenSelect = (token: any, isFromToken: boolean) => {
		if (isFromToken) {
			setFromToken(token);
			setIsFromTokenModalOpen(false);
		} else {
			setToToken(token);
			setIsToTokenModalOpen(false);
		}
		setSwapAmount(""); // Clear amount when changing tokens
	};

	const getAvailableTokensForSwap = (isFromToken: boolean) => {
		// For 'to' token, exclude the currently selected 'from' token
		if (!isFromToken) {
			return swapTokens.filter((token) => token.id !== fromToken.id);
		}
		// For 'from' token, return all tokens
		return swapTokens;
	};

	const handleAssetSelectionToggle = (assetId: string) => {
		setSelectedAssetsToDeposit((prev) => (prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]));
	};

	const handleSelectAllAssets = () => {
		if (selectedAssetsToDeposit.length === regularWalletAssets.length) {
			setSelectedAssetsToDeposit([]);
		} else {
			setSelectedAssetsToDeposit(regularWalletAssets.map((asset) => asset.id));
		}
	};

	const getSelectedAssets = () => {
		return regularWalletAssets.filter((asset) => selectedAssetsToDeposit.includes(asset.id));
	};

	const getTotalSelectedValue = () => {
		return getSelectedAssets().reduce((sum, asset) => sum + asset.balance * asset.price, 0);
	};

	const confirmDeposit = async () => {
		try {
			const selectedAssets = getSelectedAssets();
			console.log(
				"Depositing assets to Smart Wallet:",
				selectedAssets.map((a) => a.symbol)
			);

			const currentWallet = wallets[indexWallet];
			const seedPhrase = await func.decryptSeed(currentWallet.mnemonic.encrypted, currentWallet.mnemonic.salt, currentWallet.mnemonic.iv, passwordCipher);
			const provider = func.createAnchorProvider(seedPhrase, rpc);
			const solanaLendingProgram = func.SOLANA_LENDING_PROGRAM(provider);

			selectedAssets.map(async (asset) => {
				try {
					const assetMint = new PublicKey(symbolToAdress[currChain][asset.symbol]);
					const bankSmartWalletPda = func.SOLANA_LENDING_ACCOUNTS.bankSmartWalletPda(new PublicKey(pubKeys[indexWallet]));
					const bankSmartWalletAta = (await getOrCreateAssociatedTokenAccount(provider.connection, provider.wallet.payer, assetMint, bankSmartWalletPda, true)).address;
					console.log("bankSmartWalletPda: ", bankSmartWalletPda);
					console.log("bankSmartWalletAta: ", bankSmartWalletAta);
					await solanaLendingProgram.depositToSmartWallet(assetMint).rpc();
				} catch (err: any) {
					console.log("Error deposit: ", err);
				}
			});

			setDepositedAssetIds((prev) => [...new Set([...prev, ...selectedAssetsToDeposit])]);
			setHasDepositedToSmartWallet(true);
			setIsDepositModalOpen(false);
			setSelectedAssetsToDeposit([]);
		} catch (err: any) {
			console.log("Error confirm deposit: ", err);
		}
	};

	return (
		<div className="crypto-wallet relative mx-auto bg-background">
			{activeTab === "login" && <LoginContent />}
			{activeTab === "add-wallet" && <AddWalletContent setActiveTab={setActiveTab} />}
			{activeTab === "wallet-management" && <WalletManagement setActiveTab={setActiveTab} />}

			<div className="pb-20">
				{activeTab === "assets" && <AssetsContent stateValues={stateValues} stateSetters={stateSetters} />}
				{activeTab === "send" && <SendContent stateValues={stateValues} stateSetters={stateSetters} />}
				{activeTab === "receive" && <ReceiveContent selectedChain={selectedChain} />}
				{activeTab === "earn" && <EarnContent stateValues={stateValues} stateSetters={stateSetters} />}
				{activeTab === "airdrops" && <AirdropsContent stateValues={stateValues} stateSetters={stateSetters} />}
				{activeTab === "swap" && <SwapContent stateValues={stateValues} stateSetters={stateSetters} />}
				{activeTab === "activity" && <ActivityContent stateValues={stateValues} stateSetters={stateSetters} />}
				{activeTab === "settings" && <SettingsContent stateValues={stateValues} stateSetters={stateSetters} />}
			</div>

			{/* Deposit Modal */}
			<Dialog open={isDepositModalOpen} onOpenChange={setIsDepositModalOpen}>
				<DialogContent className="max-w-sm mx-auto">
					<DialogHeader>
						<DialogTitle className="text-center">Deposit to Smart Wallet</DialogTitle>
						<DialogDescription className="text-center">Transfer your assets from regular wallet to Smart Wallet to unlock advanced features</DialogDescription>
					</DialogHeader>

					<div className="space-y-4">
						{/* Select All Toggle */}
						<div className="flex items-center justify-between">
							<h4 className="font-medium">Select assets to deposit:</h4>
							<Button variant="ghost" size="sm" onClick={handleSelectAllAssets} className="text-blue-600 hover:text-blue-700">
								{selectedAssetsToDeposit.length === regularWalletAssets.length ? "Deselect All" : "Select All"}
							</Button>
						</div>

						{/* Assets to Deposit */}
						<div className="space-y-3">
							{regularWalletAssets.map((asset) => (
								<div key={asset.id} className={`flex items-center space-x-3 p-3 rounded-lg border-2 cursor-pointer transition-all duration-200 ${selectedAssetsToDeposit.includes(asset.id) ? "bg-blue-50 border-blue-200 shadow-sm" : "bg-gray-50 border-gray-200 hover:border-gray-300 hover:bg-gray-100"}`} onClick={() => handleAssetSelectionToggle(asset.id)}>
									<Checkbox checked={selectedAssetsToDeposit.includes(asset.id)} className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600 pointer-events-none" />
									<img style={{ height: "30px" }} src={asset.icon} />
									<div className="flex-1">
										<p className="font-medium text-sm">{asset.symbol}</p>
										<p className="text-xs text-gray-600">
											{tokenAmounts[asset.symbol]} {asset.symbol}
										</p>
									</div>
									<p className="text-sm font-medium">{"$ " + tokenValues[asset.symbol]}</p>
								</div>
							))}

							{/* No Selection Message */}
							{selectedAssetsToDeposit.length === 0 && <div className="text-center py-4 text-gray-500 text-sm">Select assets you want to deposit to Smart Wallet</div>}
						</div>

						{/* Total Value - Only show if assets selected */}
						{selectedAssetsToDeposit.length > 0 && (
							<div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
								<div className="flex items-center justify-between">
									<span className="font-medium">Total Selected Value:</span>
									<span className="font-medium text-blue-600">{formatCurrency(getTotalSelectedValue())}</span>
								</div>
								<div className="flex items-center justify-between mt-1">
									<span className="text-sm text-gray-600">
										{selectedAssetsToDeposit.length} asset{selectedAssetsToDeposit.length !== 1 ? "s" : ""} selected
									</span>
								</div>
							</div>
						)}

						{/* Buttons */}
						<div className="flex space-x-3">
							<Button
								variant="outline"
								className="flex-1"
								onClick={() => {
									setIsDepositModalOpen(false);
									setSelectedAssetsToDeposit([]);
								}}
							>
								Cancel
							</Button>
							<Button className={`flex-1 ${selectedAssetsToDeposit.length > 0 ? "bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700" : "bg-gray-300 text-gray-500 cursor-not-allowed"}`} onClick={confirmDeposit} disabled={selectedAssetsToDeposit.length === 0}>
								{selectedAssetsToDeposit.length === 0 ? "Select Assets to Deposit" : `Deposit ${selectedAssetsToDeposit.length} Asset${selectedAssetsToDeposit.length !== 1 ? "s" : ""}`}
							</Button>
						</div>
					</div>
				</DialogContent>
			</Dialog>

			{/* Protocol Selection Modal */}
			<Dialog open={isProtocolModalOpen} onOpenChange={setIsProtocolModalOpen}>
				<DialogContent className="max-w-sm mx-auto max-h-[90vh] overflow-hidden flex flex-col">
					<DialogHeader className="flex-shrink-0">
						<DialogTitle className="text-center">Select Protocol</DialogTitle>
						<DialogDescription className="text-center">Choose a lending protocol for {selectedToken?.symbol}</DialogDescription>
					</DialogHeader>

					<div className="flex-1 overflow-y-auto space-y-4 pr-2">
						{/* Currently Active Protocol Section */}
						{selectedToken?.currentProtocol && (
							<div>
								<h4 className="text-sm text-muted-foreground mb-3 px-1">Currently Active</h4>
								<div className="space-y-3">
									{availableProtocols
										.filter((protocol) => protocol.id === selectedToken.currentProtocol)
										.map((protocol) => (
											<div key={protocol.id} className="relative p-4 rounded-xl cursor-pointer transition-all duration-200 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 hover:border-blue-300 shadow-sm" onClick={() => handleProtocolSelect(protocol)}>
												{/* Active Indicator */}
												<div className="absolute top-3 right-3">
													<div className="size-3 bg-green-500 rounded-full animate-pulse"></div>
												</div>

												<div className="flex items-start justify-between">
													<div className="flex items-start space-x-3 flex-1">
														<div className="size-12 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm border">{protocol.icon}</div>
														<div className="flex-1 min-w-0">
															<div className="flex items-center space-x-2">
																<p className="font-semibold text-gray-900">{protocol.name}</p>
																<Badge variant="outline" className="text-xs bg-green-100 text-green-700 border-green-300">
																	Active
																</Badge>
															</div>
															<p className="text-sm text-gray-600 mt-1">{protocol.description}</p>
															<div className="flex items-center space-x-3 mt-2">
																<Badge variant={protocol.risk === "Low" ? "secondary" : "default"} className="text-xs">
																	{protocol.risk} Risk
																</Badge>
																<span className="text-xs text-gray-500">
																	{formatCrypto(selectedToken.amount)} {selectedToken.symbol} deposited
																</span>
															</div>
														</div>
													</div>
													<div className="text-right ml-3">
														<div className="flex items-center space-x-1">
															<span className="text-lg font-semibold text-green-600">{protocol.apy}%</span>
														</div>
														<span className="text-xs text-gray-500">APY</span>
													</div>
												</div>
											</div>
										))}
								</div>
							</div>
						)}

						{/* Available Protocols Section */}
						<div>
							<h4 className="text-sm text-muted-foreground mb-3 px-1">Available Protocols</h4>
							<div className="space-y-3">
								{availableProtocols
									.filter((protocol) => protocol.id !== selectedToken?.currentProtocol)
									.map((protocol) => (
										<div key={protocol.id} className="p-4 rounded-xl cursor-pointer transition-all duration-200 bg-white border border-gray-200 hover:border-gray-300 hover:shadow-sm" onClick={() => handleProtocolSelect(protocol)}>
											<div className="flex items-start justify-between">
												<div className="flex items-start space-x-3 flex-1">
													<div className="size-12 bg-gray-50 rounded-xl flex items-center justify-center text-xl border">{protocol.icon}</div>
													<div className="flex-1 min-w-0">
														<p className="font-semibold text-gray-900">{protocol.name}</p>
														<p className="text-sm text-gray-600 mt-1">{protocol.description}</p>
														<div className="flex items-center space-x-3 mt-2">
															<Badge variant={protocol.risk === "Low" ? "secondary" : "default"} className="text-xs">
																{protocol.risk} Risk
															</Badge>
														</div>
													</div>
												</div>
												<div className="text-right ml-3">
													<div className="flex items-center space-x-1">
														<span className="text-lg font-semibold text-green-600">{protocol.apy}%</span>
													</div>
													<span className="text-xs text-gray-500">APY</span>
												</div>
											</div>
										</div>
									))}
							</div>
						</div>
					</div>
				</DialogContent>
			</Dialog>

			{/* Protocol Change Confirmation Modal */}
			<Dialog open={isProtocolChangeModalOpen} onOpenChange={setIsProtocolChangeModalOpen}>
				<DialogContent className="max-w-sm mx-auto">
					<DialogHeader>
						<DialogTitle className="text-center">Switch Protocol?</DialogTitle>
						<DialogDescription className="text-center">
							Your {selectedToken?.symbol} is currently earning in {getCurrentProtocol(selectedToken)?.name}. Do you want to switch to {pendingProtocol?.name}?
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-4">
						{/* Current vs New Protocol Comparison */}
						<div className="space-y-3">
							<div className="p-3 bg-gray-50 rounded-lg">
								<div className="flex items-center justify-between">
									<div className="flex items-center space-x-2">
										<span className="text-sm text-gray-600">Current:</span>
										<span className="font-medium">{getCurrentProtocol(selectedToken)?.name}</span>
									</div>
									<span className="text-green-600 font-medium">{getCurrentProtocol(selectedToken)?.apy}% APY</span>
								</div>
							</div>

							<div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
								<div className="flex items-center justify-between">
									<div className="flex items-center space-x-2">
										<span className="text-sm text-blue-600">Switch to:</span>
										<span className="font-medium">{pendingProtocol?.name}</span>
									</div>
									<span className="text-green-600 font-medium">{pendingProtocol?.apy}% APY</span>
								</div>
							</div>
						</div>

						{/* Warning */}
						<div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
							<p className="text-sm text-yellow-800">Switching protocols may involve transaction fees and a short waiting period.</p>
						</div>

						{/* Buttons */}
						<div className="flex space-x-3">
							<Button variant="outline" className="flex-1" onClick={cancelProtocolChange}>
								Cancel
							</Button>
							<Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={confirmProtocolChange}>
								Switch Protocol
							</Button>
						</div>
					</div>
				</DialogContent>
			</Dialog>

			{/* Wallet Type Selector Modal */}
			<Dialog open={isWalletTypeModalOpen} onOpenChange={setIsWalletTypeModalOpen}>
				<DialogContent className="max-w-sm mx-auto">
					<DialogHeader>
						<DialogTitle className="text-center">Select Wallet Type</DialogTitle>
						<DialogDescription className="text-center">Choose between Smart Wallet and regular Wallet</DialogDescription>
					</DialogHeader>

					{/* Wallet Types List */}
					<div className="space-y-3">
						{walletTypes.map((walletType) => (
							<div key={walletType.id} className={`flex items-center justify-between p-4 rounded-lg cursor-pointer transition-all duration-200 ${selectedWalletType.id === walletType.id ? "bg-gradient-to-r " + walletType.gradient + " text-white shadow-lg" : "bg-gray-50 hover:bg-gray-100"}`} onClick={() => handleWalletTypeSelect(walletType)}>
								<div className="flex items-center space-x-3">
									<div className={`size-10 rounded-full flex items-center justify-center ${selectedWalletType.id === walletType.id ? "bg-white/20 text-white" : "bg-gradient-to-br " + walletType.gradient + " text-white"}`}>{walletType.icon}</div>
									<div>
										<p className={`font-medium ${selectedWalletType.id === walletType.id ? "text-white" : "text-gray-900"}`}>{walletType.name}</p>
										<p className={`text-sm ${selectedWalletType.id === walletType.id ? "text-white/80" : "text-gray-500"}`}>{walletType.description}</p>
									</div>
								</div>
								{selectedWalletType.id === walletType.id && (
									<div className="size-6 bg-white/20 rounded-full flex items-center justify-center">
										<div className="size-3 bg-white rounded-full"></div>
									</div>
								)}
							</div>
						))}
					</div>
				</DialogContent>
			</Dialog>

			{/* Chain Selector Modal */}
			<Dialog open={isChainModalOpen} onOpenChange={setIsChainModalOpen}>
				<DialogContent className="max-w-sm mx-auto">
					<DialogHeader>
						<DialogTitle className="text-center">Networks</DialogTitle>
						<DialogDescription className="text-center">Select a blockchain network for your wallet</DialogDescription>
					</DialogHeader>

					{/* Search Bar */}
					<div className="relative">
						<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 size-4" />
						<Input placeholder="Search for a chain" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 bg-gray-50 border-gray-200" />
					</div>

					{/* Networks List */}
					<div className="space-y-3 max-h-96 overflow-y-auto">
						{filteredChains.map((chain) => (
							<div key={chain.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors" onClick={() => handleChainSelect(chain)}>
								<div className="flex items-center space-x-3">
									<img style={{ height: "40px" }} src={chain.icon} />
									<div>
										<p className="font-medium">{chain.name}</p>
										{(selectedWalletType.id === "smart" ? smartWallets : pubKeys)[indexWallet] && (
											<div className="flex items-center space-x-2">
												<p className="text-sm text-gray-500">{(selectedWalletType.id === "smart" ? smartWallets : pubKeys)[indexWallet].slice(0, 4) + "..." + (selectedWalletType.id === "smart" ? smartWallets : pubKeys)[indexWallet].slice(-4)}</p>
												<Button
													variant="ghost"
													size="icon"
													className="size-4 p-0"
													onClick={() => {
														navigator.clipboard.writeText((selectedWalletType.id === "smart" ? smartWallets : pubKeys)[indexWallet]).then(() => {
															setCopiedAddress((selectedWalletType.id === "smart" ? smartWallets : pubKeys)[indexWallet]);
															setTimeout(() => setCopiedAddress(""), 2000);
														});
													}}
													style={{ cursor: "pointer" }}
												>
													{copiedAddress === (selectedWalletType.id === "smart" ? smartWallets : pubKeys)[indexWallet] ? <CopyCheck className="size-3" /> : <Copy className="size-3" />}
												</Button>
											</div>
										)}
									</div>
								</div>
								<div className="flex items-center space-x-2">
									<p className="font-medium">{chain.balance}</p>
									<Button variant="ghost" size="icon" className="size-6 p-0">
										<Star className={`size-4 ${chain === selectedChain ? "fill-yellow-400 text-yellow-400" : "text-gray-400"}`} />
									</Button>
								</div>
							</div>
						))}
					</div>
				</DialogContent>
			</Dialog>
			{/* Notifications Modal */}
			<Dialog open={isNotificationModalOpen} onOpenChange={setIsNotificationModalOpen}>
				<DialogContent className="max-w-sm mx-auto max-h-[90vh] overflow-hidden flex flex-col">
					<DialogHeader className="flex-shrink-0">
						<div className="flex items-center justify-between">
							<DialogTitle>Notifications</DialogTitle>
							<Button variant="ghost" size="sm" onClick={markAllAsRead}>
								Mark all as read
							</Button>
						</div>
					</DialogHeader>

					{/* Filter Tabs */}
					<div className="flex space-x-2 mb-4 flex-shrink-0">
						<Button variant="outline" size="sm" className={`text-xs ${notificationFilter === "all" ? "bg-blue-600 text-white" : ""}`} onClick={() => setNotificationFilter("all")}>
							All
						</Button>
						<Button variant="outline" size="sm" className={`text-xs ${notificationFilter === "unread" ? "bg-blue-600 text-white" : ""}`} onClick={() => setNotificationFilter("unread")}>
							Unread
						</Button>
						<Button variant="outline" size="sm" className={`text-xs ${notificationFilter === "airdrop" ? "bg-blue-600 text-white" : ""}`} onClick={() => setNotificationFilter("airdrop")}>
							Airdrops
						</Button>
					</div>

					{/* Notifications List */}
					<div className="flex-1 overflow-y-auto space-y-3 pr-2">
						{filteredNotifications.map((notification) => (
							<div key={notification.id} className={`p-3 rounded-lg border transition-all duration-200 cursor-pointer ${!notification.isRead ? "bg-blue-50 border-blue-200 hover:bg-blue-100" : "bg-white border-gray-200 hover:bg-gray-50"}`} onClick={() => handleNotificationAction(notification)}>
								<div className="flex items-start space-x-3">
									<div className={`size-10 bg-gradient-to-br ${notification.color} rounded-full flex items-center justify-center text-white flex-shrink-0`}>{notification.icon}</div>
									<div className="flex-1 min-w-0">
										<div className="flex items-center justify-between">
											<h4 className="font-medium text-sm">{notification.title}</h4>
											{!notification.isRead && <div className="size-2 bg-blue-500 rounded-full flex-shrink-0"></div>}
										</div>
										<p className="text-xs text-gray-600 mt-1">{notification.description}</p>
										<div className="flex items-center justify-between mt-2">
											<span className="text-xs text-gray-500">{notification.timestamp}</span>
											{notification.amount && <span className="text-xs font-medium text-green-600">{notification.amount}</span>}
										</div>
									</div>
								</div>
							</div>
						))}

						{filteredNotifications.length === 0 && (
							<div className="text-center py-8">
								<Bell className="size-12 mx-auto text-gray-300 mb-3" />
								<p className="text-gray-500">No notifications found</p>
							</div>
						)}
					</div>
				</DialogContent>
			</Dialog>
			{/* Smart Wallet Required Modal */}
			<Dialog open={isSmartWalletRequiredModalOpen} onOpenChange={setIsSmartWalletRequiredModalOpen}>
				<DialogContent className="max-w-sm mx-auto">
					<DialogHeader>
						<DialogTitle className="text-center">Smart Wallet Required</DialogTitle>
						<DialogDescription className="text-center">This feature requires a Smart Wallet to access advanced earning and airdrop features.</DialogDescription>
					</DialogHeader>

					<div className="space-y-4">
						<div className="text-center">
							<div className="size-16 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
								<Zap className="size-8 text-white" />
							</div>
							<h4 className="font-medium mb-2">Upgrade to Smart Wallet</h4>
							<p className="text-sm text-muted-foreground">Get access to advanced features like automated earning, airdrop events, and AI-powered optimizations.</p>
						</div>

						<div className="flex space-x-3">
							<Button variant="outline" className="flex-1" onClick={() => setIsSmartWalletRequiredModalOpen(false)}>
								Cancel
							</Button>
							<Button className="flex-1 bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700" onClick={handleCreateSmartWallet}>
								Create Smart Wallet
							</Button>
						</div>
					</div>
				</DialogContent>
			</Dialog>
			{/* Add Token to Earn Modal */}
			<Dialog open={isAddTokenModalOpen} onOpenChange={setIsAddTokenModalOpen}>
				<DialogContent className="max-w-sm mx-auto">
					<DialogHeader>
						<DialogTitle className="text-center">Add Token to Earn</DialogTitle>
						<DialogDescription className="text-center">Select a token from your wallet to start earning</DialogDescription>
					</DialogHeader>

					<div className="space-y-3 max-h-96 overflow-y-auto">
						{getAvailableAssetsForEarn().map((asset) => (
							<div key={asset.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors" onClick={() => handleAssetSelectForEarn(asset)}>
								<div className="flex items-center space-x-3">
									{/* <div className="size-10 bg-gradient-to-br from-orange-400 to-yellow-500 rounded-full flex items-center justify-center text-white">{asset.icon}</div> */}
									<img style={{ height: "30px" }} src={asset.icon} />
									<div>
										<p className="font-medium">{asset.name}</p>
										<p className="text-sm text-gray-500">
											{formatCrypto(asset.balance)} {asset.symbol}
										</p>
									</div>
								</div>
								<p className="font-medium">{formatCurrency(asset.balance * asset.price)}</p>
							</div>
						))}

						{getAvailableAssetsForEarn().length === 0 && (
							<div className="text-center py-8">
								<Coins className="size-12 mx-auto text-gray-300 mb-3" />
								<p className="text-gray-500">All your tokens are already earning</p>
							</div>
						)}
					</div>
				</DialogContent>
			</Dialog>
			{/* From Token Selection Modal */}
			<Dialog open={isFromTokenModalOpen} onOpenChange={setIsFromTokenModalOpen}>
				<DialogContent className="max-w-sm mx-auto max-h-[90vh] overflow-hidden flex flex-col">
					<DialogHeader className="flex-shrink-0">
						<DialogTitle className="text-center">Select Token</DialogTitle>
						<DialogDescription className="text-center">Choose a token to swap from</DialogDescription>
					</DialogHeader>

					{/* Search Bar */}
					<div className="px-1 pb-4 flex-shrink-0">
						<div className="relative">
							<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 size-4" />
							<Input placeholder="Search tokens..." className="pl-10 bg-gray-50 border-gray-200 rounded-xl" />
						</div>
					</div>

					<div className="flex-1 overflow-y-auto space-y-2 pr-2">
						{getAvailableTokensForSwap(true).map((token) => (
							<Card key={token.id} className="p-4 hover:bg-blue-50 hover:border-blue-200 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-sm" onClick={() => handleTokenSelect(token, true)}>
								<div className="flex items-center justify-between">
									<div className="flex items-center space-x-3">
										<img style={{ height: "40px" }} src={token.icon} />
										<div>
											<div className="flex items-center space-x-2">
												<p className="font-semibold">{token.symbol}</p>
												<Badge variant="outline" className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600">
													{token.network}
												</Badge>
											</div>
											<p className="text-sm text-gray-500">{formatCrypto(token.balance)} available</p>
										</div>
									</div>
									<div className="text-right">
										<p className="font-semibold">${token.usdValue.toFixed(2)}</p>
										<p className="text-xs text-gray-500">${(token.balance * token.usdValue).toFixed(2)}</p>
									</div>
								</div>
							</Card>
						))}

						{/* Popular Tokens Section */}
						<div className="pt-4">
							<h4 className="text-sm font-medium text-gray-600 mb-3 px-1">Popular Tokens</h4>
							<div className="grid grid-cols-4 gap-2">
								{getAvailableTokensForSwap(true)
									.slice(0, 4)
									.map((token) => (
										<div key={`popular-${token.id}`} className="p-3 bg-gray-50 hover:bg-blue-50 rounded-xl cursor-pointer transition-colors flex flex-col items-center justify-center text-center" onClick={() => handleTokenSelect(token, true)}>
											<img className="mb-2" style={{ height: "40px", width: "40px" }} src={token.icon} alt={`${token.symbol} logo`} />
											<p className="text-xs font-medium">{token.symbol}</p>
										</div>
									))}
							</div>
						</div>
					</div>
				</DialogContent>
			</Dialog>
			{/* To Token Selection Modal */}
			<Dialog open={isToTokenModalOpen} onOpenChange={setIsToTokenModalOpen}>
				<DialogContent className="max-w-sm mx-auto max-h-[90vh] overflow-hidden flex flex-col">
					<DialogHeader className="flex-shrink-0">
						<DialogTitle className="text-center">Select Token</DialogTitle>
						<DialogDescription className="text-center">Choose a token to swap to</DialogDescription>
					</DialogHeader>

					{/* Search Bar */}
					<div className="px-1 pb-4 flex-shrink-0">
						<div className="relative">
							<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 size-4" />
							<Input placeholder="Search tokens..." className="pl-10 bg-gray-50 border-gray-200 rounded-xl" />
						</div>
					</div>

					<div className="flex-1 overflow-y-auto space-y-2 pr-2">
						{getAvailableTokensForSwap(false).map((token) => (
							<Card key={token.id} className="p-4 hover:bg-blue-50 hover:border-blue-200 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-sm" onClick={() => handleTokenSelect(token, false)}>
								<div className="flex items-center justify-between">
									<div className="flex items-center space-x-3">
										<img style={{ height: "50px" }} src={token.icon} />
										<div>
											<div className="flex items-center space-x-2">
												<p className="font-semibold">{token.symbol}</p>
												<Badge variant="outline" className="text-xs px-2 py-0.5 bg-gray-100 text-gray-600">
													{token.network}
												</Badge>
											</div>
											<p className="text-sm text-gray-500">{formatCrypto(token.balance)} available</p>
										</div>
									</div>
									<div className="text-right">
										<p className="font-semibold">${token.usdValue.toFixed(2)}</p>
										<p className="text-xs text-gray-500">${(token.balance * token.usdValue).toFixed(2)}</p>
									</div>
								</div>
							</Card>
						))}

						{/* Popular Tokens Section */}
						<div className="pt-4">
							<h4 className="text-sm font-medium text-gray-600 mb-3 px-1">Popular Tokens</h4>
							<div className="grid grid-cols-4 gap-2">
								{getAvailableTokensForSwap(false)
									.slice(0, 4)
									.map((token) => (
										<div key={`popular-${token.id}`} className="p-3 bg-gray-50 hover:bg-blue-50 rounded-xl cursor-pointer transition-colors text-center" onClick={() => handleTokenSelect(token, false)}>
											<img style={{ height: "30px" }} src={token.icon} />
											<p className="text-xs font-medium">{token.symbol}</p>
										</div>
									))}
							</div>
						</div>
					</div>
				</DialogContent>
			</Dialog>
			{/* Airdrop Details Modal */}
			<Dialog open={isAirdropModalOpen} onOpenChange={setIsAirdropModalOpen}>
				<DialogContent className="max-w-sm mx-auto">
					<DialogHeader>
						<DialogTitle className="text-center">{selectedAirdrop?.title}</DialogTitle>
						<DialogDescription className="text-center">{selectedAirdrop?.description}</DialogDescription>
					</DialogHeader>

					{selectedAirdrop && (
						<div className="space-y-4">
							{/* Airdrop Icon and Status */}
							<div className="text-center">
								<div className={`size-16 bg-gradient-to-br ${selectedAirdrop.gradient} rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl`}>{selectedAirdrop.icon}</div>
								<Badge variant={selectedAirdrop.status === "active" ? "default" : selectedAirdrop.status === "upcoming" ? "secondary" : "outline"} className="capitalize">
									{selectedAirdrop.status}
								</Badge>
							</div>

							{/* Requirements and Rewards */}
							<div className="grid grid-cols-2 gap-4">
								<div className="text-center p-3 bg-gray-50 rounded-lg">
									<p className="text-xs text-gray-600 mb-1">Required</p>
									<p className="font-medium">
										{selectedAirdrop.minimumRequired} {selectedAirdrop.tokenRequired}
									</p>
								</div>
								<div className="text-center p-3 bg-green-50 rounded-lg">
									<p className="text-xs text-gray-600 mb-1">Estimated Reward</p>
									<p className="font-medium text-green-600">{selectedAirdrop.estimatedReward}</p>
								</div>
							</div>

							{/* Progress */}
							<div>
								<div className="flex justify-between text-sm mb-2">
									<span>Participants</span>
									<span>
										{selectedAirdrop.participants.toLocaleString()} / {selectedAirdrop.maxParticipants.toLocaleString()}
									</span>
								</div>
								<div className="w-full bg-gray-200 rounded-full h-2">
									<div className={`h-2 bg-gradient-to-r ${selectedAirdrop.gradient} rounded-full transition-all duration-300`} style={{ width: `${selectedAirdrop.progress}%` }}></div>
								</div>
							</div>

							{/* Duration and Deadline */}
							<div className="grid grid-cols-2 gap-4 text-sm">
								<div>
									<p className="text-gray-600">Duration</p>
									<p className="font-medium">{selectedAirdrop.duration}</p>
								</div>
								<div>
									<p className="text-gray-600">Deadline</p>
									<p className="font-medium">{selectedAirdrop.deadline}</p>
								</div>
							</div>

							{/* Action Button */}
							<Button className={`w-full ${selectedAirdrop.status === "active" ? "bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700" : selectedAirdrop.status === "upcoming" ? "bg-gray-400 cursor-not-allowed" : "bg-gray-300 cursor-not-allowed"}`} onClick={joinAirdrop} disabled={selectedAirdrop.status !== "active"}>
								{selectedAirdrop.status === "active" ? "Join Airdrop" : selectedAirdrop.status === "upcoming" ? "Coming Soon" : "Event Ended"}
							</Button>
						</div>
					)}
				</DialogContent>
			</Dialog>

			{listAllowBottomBar.includes(activeTab) && (
				<div className="fixed bottom-0 left-0 right-0 bg-white border-t">
					<div className="flex justify-around py-3">
						<Button style={{ cursor: "pointer" }} variant="ghost" className={`flex-col space-y-1 ${activeTab === "assets" ? "text-blue-600" : "text-gray-500"}`} onClick={() => setActiveTab("assets")}>
							<Wallet className="size-5" />
							<span className="text-xs">Assets</span>
						</Button>
						<Button style={{ cursor: "pointer" }} variant="ghost" className={`flex-col space-y-1 ${activeTab === "earn" ? "text-blue-600" : "text-gray-500"}`} onClick={async () => await handleTabChange("earn")}>
							<Coins className="size-5" />
							<span className="text-xs">Earn</span>
						</Button>
						<Button style={{ cursor: "pointer" }} variant="ghost" className={`flex-col space-y-1 ${activeTab === "airdrops" ? "text-blue-600" : "text-gray-500"}`} onClick={async () => await handleTabChange("airdrops")}>
							<Gift className="size-5" />
							<span className="text-xs">Airdrops</span>
						</Button>
						<Button style={{ cursor: "pointer" }} variant="ghost" className={`flex-col space-y-1 ${activeTab === "swap" ? "text-blue-600" : "text-gray-500"}`} onClick={() => setActiveTab("swap")}>
							<ArrowUpDown className="size-5" />
							<span className="text-xs">Swap</span>
						</Button>
						<Button
							variant="ghost"
							style={{ cursor: "pointer" }}
							className={`flex-col space-y-1 ${activeTab === "activity" ? "text-blue-600" : "text-gray-500"}`}
							onClick={() => {
								setActiveTab("activity");
								console.log(activeTab);
							}}
						>
							<Clock className="size-5" />
							<span className="text-xs">Activity</span>
						</Button>
						<Button style={{ cursor: "pointer" }} variant="ghost" className={`flex-col space-y-1 ${activeTab === "settings" ? "text-blue-600" : "text-gray-500"}`} onClick={() => setActiveTab("settings")}>
							<Settings className="size-5" />
							<span className="text-xs">Settings</span>
						</Button>
					</div>
				</div>
			)}
		</div>
	);
}
