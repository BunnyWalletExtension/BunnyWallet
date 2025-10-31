import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Switch } from "./ui/switch";
import { Settings, Send, ChevronDown, ArrowUpDown } from "lucide-react";
import swapCenterImage from "../assets/a2492d1503964d1c167f01802f7f2e3bebe5747c.png";
import { airdropEvents, availableProtocols, chains, cryptoAssets, earningTokens, notifications, regularWalletAssets, swapTokens, walletTypes } from "../config/const";

function SwapContent({ stateValues, stateSetters }: { stateValues: any; stateSetters: any }) {
	// Check if Smart Wallet is required for features
	const checkSmartWalletRequired = (tab: string) => {
		if ((tab === "earn" || tab === "airdrops") && stateValues.selectedWalletType.id !== "smart") {
			stateSetters.setIsSmartWalletRequiredModalOpen(true);
			return false;
		}
		return true;
	};

	const getSelectedAssets = () => {
		return regularWalletAssets.filter((asset) => stateValues.selectedAssetsToDeposit.includes(asset.id));
	};

	const handlePercentageSelect = (percentage: number) => {
		const amount = ((stateValues.fromToken.balance * percentage) / 100).toString();
		stateSetters.setSwapAmount(amount);
	};

	const calculateUsdValue = (amount: string, token: any) => {
		if (!amount || amount === "0") return "0";
		return (parseFloat(amount) * token.usdValue).toFixed(2);
	};

	const calculateSwapOutput = () => {
		if (!stateValues.swapAmount || stateValues.swapAmount === "0") return "0";
		// Simple conversion rate based on USD values for demo
		const rate = stateValues.fromToken.usdValue / stateValues.toToken.usdValue;
		const outputAmount = parseFloat(stateValues.swapAmount) * rate;
		return outputAmount.toFixed(6);
	};

	const handleSwapTokens = () => {
		const temp = stateValues.fromToken;
		stateSetters.setFromToken(stateValues.toToken);
		stateSetters.setToToken(temp);
		stateSetters.setSwapAmount(""); // Clear amount when swapping tokens
	};

	const hasSwapAmount = () => {
		return stateValues.swapAmount && parseFloat(stateValues.swapAmount) > 0;
	};

	const handleSwapExecute = () => {
		console.log("Executing swap:", {
			from: stateValues.fromToken.symbol,
			to: stateValues.toToken.symbol,
			amount: stateValues.swapAmount,
			sendToAnotherWallet: stateValues.sendToAnotherWallet,
		});
	};

	return (
		<div className="space-y-4">
			{/* Header */}
			<div className="flex items-center justify-between px-4 pt-4">
				<h2>Swap</h2>
				<Button variant="ghost" size="icon">
					<Settings className="size-5" />
				</Button>
			</div>

			<div className="px-4 space-y-3">
				{/* From Token Section - Compact */}
				<div className="space-y-2">
					{/* Compact Token Card with integrated chain and percentage buttons */}
					<div className="relative p-3 bg-gray-100 rounded-2xl cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => stateSetters.setIsFromTokenModalOpen(true)}>
						{/* Chain selector - top left */}
						<div
							className="absolute top-2 left-2 flex items-center space-x-1 px-2 py-1 bg-white rounded-full border text-xs cursor-pointer hover:bg-gray-50"
							onClick={(e) => {
								e.stopPropagation();
								stateSetters.setIsChainModalOpen(true);
							}}
						>
							<img style={{ height: "15px" }} src={stateValues.selectedChain.icon} />
							<span className="text-xs">{stateValues.selectedChain.name}</span>
							<ChevronDown className="size-2 text-gray-500" />
						</div>

						{/* Percentage buttons - top right */}
						<div className="absolute top-2 right-2 flex space-x-1">
							<Button
								variant="outline"
								size="sm"
								className="px-2 py-0.5 h-6 text-xs bg-white border-gray-300 hover:bg-gray-200 rounded-full"
								onClick={(e) => {
									e.stopPropagation();
									handlePercentageSelect(50);
								}}
							>
								50%
							</Button>
							<Button
								variant="outline"
								size="sm"
								className="px-2 py-0.5 h-6 text-xs bg-white border-gray-300 hover:bg-gray-200 rounded-full"
								onClick={(e) => {
									e.stopPropagation();
									handlePercentageSelect(100);
								}}
							>
								Max
							</Button>
						</div>

						{/* Main content */}
						<div className="flex items-center justify-between mt-6">
							<div className="flex items-center space-x-3">
								<img style={{ height: "50px" }} src={stateValues.fromToken.icon} />
								<div>
									<div className="flex items-center space-x-2">
										<span className="font-bold text-lg">{stateValues.fromToken.symbol}</span>
										<ChevronDown className="size-4 text-gray-500" />
									</div>
									<p className="text-xs text-gray-500">Balance: {stateValues.fromToken.balance}</p>
								</div>
							</div>

							<div className="text-right" onClick={(e) => e.stopPropagation()}>
								<Input value={stateValues.swapAmount} onChange={(e) => stateSetters.setSwapAmount(e.target.value)} placeholder="0" className="text-right text-2xl font-bold border-0 bg-transparent p-0 h-auto focus:ring-0 focus-visible:ring-0 w-20 text-gray-900" type="number" step="any" onClick={(e) => e.stopPropagation()} />
								<div className="flex items-center justify-end mt-1">
									<span className="text-xs text-gray-500">≈${calculateUsdValue(stateValues.swapAmount, stateValues.fromToken)}</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Compact Swap Center Icon */}
				<div className="flex justify-center py-1">
					<Button variant="ghost" size="icon" className="size-8 bg-white rounded-full shadow-sm transition-all duration-300 hover:scale-105 border border-gray-200" onClick={handleSwapTokens}>
						<ArrowUpDown className="size-4 transition-transform duration-300 hover:rotate-180" />
					</Button>
				</div>

				{/* To Token Section - Compact */}
				<div className="space-y-2">
					{/* Compact Token Card */}
					<div className="relative p-3 bg-gray-100 rounded-2xl cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => stateSetters.setIsToTokenModalOpen(true)}>
						{/* Chain selector - top left */}
						<div
							className="absolute top-2 left-2 flex items-center space-x-1 px-2 py-1 bg-white rounded-full border text-xs cursor-pointer hover:bg-gray-50"
							onClick={(e) => {
								e.stopPropagation();
								stateSetters.setIsChainModalOpen(true);
							}}
						>
							<img style={{ height: "15px" }} src={stateValues.selectedChain.icon} />
							<span className="text-xs">{stateValues.selectedChain.name}</span>
							<ChevronDown className="size-2 text-gray-500" />
						</div>

						{/* Main content */}
						<div className="flex items-center justify-between mt-6">
							<div className="flex items-center space-x-3">
								<img style={{ height: "50px" }} src={stateValues.toToken.icon} />
								<div>
									<div className="flex items-center space-x-2">
										<span className="font-bold text-lg">{stateValues.toToken.symbol}</span>
										<ChevronDown className="size-4 text-gray-500" />
									</div>
									<p className="text-xs text-gray-500">Balance: {stateValues.toToken.balance}</p>
								</div>
							</div>

							<div className="text-right">
								<div className="text-2xl font-bold text-gray-900">{calculateSwapOutput()}</div>
								<div className="flex items-center justify-end mt-1">
									<span className="text-xs text-gray-500">≈${calculateUsdValue(calculateSwapOutput(), stateValues.toToken)}</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Swap Button - More compact */}
				<div className="mt-4">
					<Button className={`w-full h-12 rounded-2xl font-medium transition-all duration-300 ${hasSwapAmount() ? "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl" : "bg-gray-200 text-gray-500 cursor-not-allowed"}`} disabled={!hasSwapAmount()} onClick={handleSwapExecute}>
						{hasSwapAmount() ? (
							<div className="flex items-center justify-center space-x-2">
								<img src={swapCenterImage} alt="" className="size-4 brightness-0 invert" />
								<span>
									Swap {stateValues.swapAmount} {stateValues.fromToken.symbol}
								</span>
							</div>
						) : (
							<div className="flex items-center justify-center space-x-2">
								<span>Enter amount to swap</span>
								<ArrowUpDown className="size-4" />
							</div>
						)}
					</Button>
				</div>

				{/* Optional: Compact advanced options - only when amount entered */}
				{hasSwapAmount() && (
					<div className="mt-3">
						<Card className="p-3">
							<div className="space-y-2 text-sm">
								<div className="flex items-center justify-between">
									<span className="text-gray-600">Slippage:</span>
									<span className="font-medium">{stateValues.swapSlippage}%</span>
								</div>
								<div className="flex items-center justify-between">
									<span className="text-gray-600">Min. received:</span>
									<span className="font-medium">
										{(parseFloat(calculateSwapOutput()) * (1 - parseFloat(stateValues.swapSlippage) / 100)).toFixed(6)} {stateValues.toToken.symbol}
									</span>
								</div>
								<div className="flex items-center justify-between">
									<span className="text-gray-600 flex items-center">
										<Send className="size-3 mr-1" />
										Send to another wallet
									</span>
									<Switch checked={stateValues.sendToAnotherWallet} onCheckedChange={stateSetters.setSendToAnotherWallet} />
								</div>
							</div>
						</Card>
					</div>
				)}
			</div>
		</div>
	);
}

export default SwapContent;
