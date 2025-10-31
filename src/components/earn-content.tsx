import { Bot, Droplets, Plus, Settings2, Shield, Target } from "lucide-react";
import { availableProtocols, earnCategories, earningTokens, liquidityPools, symbolToAdress } from "../config/const";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Switch } from "./ui/switch";
import { useEffect, useState } from "react";
import { SOLANA_LENDING_PROGRAM } from "../functions";
import { useSelector } from "react-redux";
import * as func from "../functions/index";
import { ComputeBudgetProgram, PublicKey } from "@solana/web3.js";
import { BN } from "bn.js";

function EarnContent({ stateValues, stateSetters }: { stateValues: any; stateSetters: any }) {
	const passwordCipher = useSelector((state: any) => state.password.ciphertext);
	const wallets = useSelector((state: any) => state.wallets.value);
	const indexWallet = useSelector((state: any) => state.wallets.indexWallet);
	const pubKeys = useSelector((state: any) => state.wallets.pubKeys);
	const smartWallets = useSelector((state: any) => state.wallets.smartWallets);
	const rpc = useSelector((state: any) => state.chain.rpc);
	const currChain = useSelector((state: any) => state.chain.curr);

	const [prevEarningTokens, setPrevEarningTokens] = useState([]);

	useEffect(() => {
		async function initAgentState() {
			try {
				const currWallet = wallets[indexWallet];
				const seedPhrase = await func.decryptSeed(currWallet.mnemonic.encrypted, currWallet.mnemonic.salt, currWallet.mnemonic.iv, passwordCipher);
				const provider = func.createAnchorProvider(seedPhrase, rpc);
				const solanaLendingProgram = SOLANA_LENDING_PROGRAM(provider);
				const smartWallet = await solanaLendingProgram.smartWallet(provider.publicKey);
				console.log("Smart Wallet Agent: ", smartWallet.agent.toString());
				stateSetters.setIsProEarn(smartWallet.agent.toString() !== pubKeys[indexWallet]);
				// warning
				// stateSetters.setIsProEarn(false);
			} catch (err: any) {
				console.log("Error when initAgentState: ", err);
			}
		}
		initAgentState();
	}, [pubKeys, indexWallet]);

	const handleSwithAgent = async () => {
		try {
			const currWallet = wallets[indexWallet];
			const seedPhrase = await func.decryptSeed(currWallet.mnemonic.encrypted, currWallet.mnemonic.salt, currWallet.mnemonic.iv, passwordCipher);
			const provider = func.createAnchorProvider(seedPhrase, rpc);
			const solanaLendingProgram = SOLANA_LENDING_PROGRAM(provider);
			// const modifyComputeUnits = ComputeBudgetProgram.setComputeUnitLimit({
			// 	units: 1_400_000,
			// });
			// await solanaLendingProgram.requestSwitchAgent().preInstructions([modifyComputeUnits]).rpc();
			const user = new PublicKey(stateValues.isProEarn ? pubKeys[indexWallet] : pubKeys[indexWallet]);
			await solanaLendingProgram.switchAgent(user).rpc();
			stateSetters.setIsProEarn(!stateValues.isProEarn);
		} catch (err: any) {
			console.log("Error when switch agent: ", pubKeys[indexWallet], err);
		}
	};

	const handleTokenClick = (token: any) => {
		if (!stateValues.isProEarn) {
			stateSetters.setSelectedToken(token);
			stateSetters.setIsProtocolModalOpen(true);
		}
	};

	const formatCrypto = (amount: number, decimals = 4) => {
		return amount.toFixed(decimals);
	};

	const getCurrentProtocol = (token: any) => {
		if (!token || !token.currentProtocol) return null;
		return availableProtocols.find((p) => p.id === token.currentProtocol);
	};

	const handleAddTokenToEarn = () => {
		if (!stateValues.isProEarn) {
			stateSetters.setIsAddTokenModalOpen(true);
		}
	};

	const renderEarnCategoryContent = () => {
		switch (stateValues.selectedEarnType) {
			case "lending":
				return (
					<>
						{/* Simple/Pro Toggle */}
						<div className="px-4">
							<Card className="p-4">
								<div className="flex items-center justify-between">
									<div className="flex items-center space-x-3">
										<div className={`size-8 rounded-full flex items-center justify-center ${stateValues.isProEarn ? "bg-purple-100 text-purple-600" : "bg-blue-100 text-blue-600"}`}>{stateValues.isProEarn ? <Bot className="size-4" /> : <Settings2 className="size-4" />}</div>
										<div>
											<p className="font-medium">{stateValues.isProEarn ? "AI Managed" : "Simple Earn"}</p>
											<p className="text-sm text-muted-foreground">{stateValues.isProEarn ? "AI optimizes protocols automatically" : "Choose protocols manually"}</p>
										</div>
									</div>
									<Switch style={{ cursor: "pointer" }} checked={stateValues.isProEarn} onCheckedChange={handleSwithAgent} />
								</div>
							</Card>
						</div>

						{/* Earning Tokens List */}
						<div className="px-4">
							<h3 className="mb-4">Your Earning Tokens</h3>
							<div className="space-y-3">
								{earningTokens.map((token) => (
									<Card key={token.id} className={`p-4 transition-all duration-200 ${stateValues.isProEarn ? "bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200 shadow-sm" : "cursor-pointer hover:shadow-md bg-white"}`} onClick={() => handleTokenClick(token)}>
										<div className="flex items-center justify-between">
											<div className="flex items-center space-x-3">
												{/* <div className={`size-12 bg-gradient-to-br ${token.color} rounded-full flex items-center justify-center text-white`}>{token.icon}</div> */}
												<img style={{ height: "30px" }} src={token.icon} />
												<div>
													<p className="font-medium">{token.name}</p>
													<p className="text-sm text-muted-foreground">
														{formatCrypto(token.amount)} {token.symbol}
													</p>
													{/* Current Protocol Display */}
													{getCurrentProtocol(token) && (
														<div className="flex items-center space-x-1 mt-1">
															<Badge variant="outline" className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 border-blue-200">
																{getCurrentProtocol(token)?.icon} {getCurrentProtocol(token)?.name}
															</Badge>
														</div>
													)}
												</div>
											</div>
											<div className="text-right">
												<div className="flex items-center space-x-1">
													<span className="text-lg text-green-600">{token.apy}%</span>
													<span className="text-sm text-muted-foreground">APY</span>
												</div>
												<p className="text-sm text-green-600">+${token.earning}/month</p>
											</div>
										</div>
									</Card>
								))}
							</div>
						</div>

						{/* Add Token Button */}
						<div className="px-4">
							<Button variant="outline" className="w-full" disabled={stateValues.isProEarn} onClick={handleAddTokenToEarn}>
								<Plus className="size-4 mr-2" />
								{stateValues.isProEarn ? "AI will add optimal tokens" : "Add Token to Earn"}
							</Button>
						</div>
					</>
				);

			case "pools":
				return (
					<>
						{/* Liquidity Pools List */}
						<div className="px-4">
							<h3 className="mb-4">Available Pools</h3>
							<div className="space-y-3">
								{liquidityPools.map((pool) => (
									<Card key={pool.id} className="p-4 cursor-pointer hover:shadow-md transition-shadow">
										<div className="flex items-center justify-between">
											<div className="flex items-center space-x-3">
												<div className="flex -space-x-2">
													<div className={`size-10 bg-gradient-to-br ${pool.color} rounded-full flex items-center justify-center text-white border-2 border-white z-10`}>{pool.icon1}</div>
													<div className={`size-10 bg-gradient-to-br ${pool.color} rounded-full flex items-center justify-center text-white border-2 border-white`}>{pool.icon2}</div>
												</div>
												<div>
													<p className="font-medium">{pool.pair}</p>
													<div className="flex items-center space-x-2">
														<Badge variant="secondary" className="text-xs">
															{pool.version}
														</Badge>
														<span className="text-xs text-muted-foreground">{pool.fee}</span>
													</div>
												</div>
											</div>
											<div className="text-right">
												<p className="text-lg text-green-600">{pool.apr}% APR</p>
											</div>
										</div>
									</Card>
								))}
							</div>
						</div>

						{/* Add Liquidity Button */}
						<div className="px-4">
							<Button className="w-full bg-blue-600 hover:bg-blue-700">
								<Droplets className="size-4 mr-2" />
								Add Liquidity
							</Button>
						</div>
					</>
				);

			case "staking":
				return (
					<div className="px-4">
						<Card className="p-8 text-center">
							<Shield className="size-12 mx-auto mb-4 text-blue-500" />
							<h3 className="mb-2">Staking Coming Soon</h3>
							<p className="text-muted-foreground text-sm mb-4">Stake your tokens to help secure blockchain networks and earn rewards.</p>
							<Button variant="outline" disabled>
								<Shield className="size-4 mr-2" />
								Start Staking
							</Button>
						</Card>
					</div>
				);

			case "farming":
				return (
					<div className="px-4">
						<Card className="p-8 text-center">
							<Target className="size-12 mx-auto mb-4 text-green-500" />
							<h3 className="mb-2">Yield Farming Coming Soon</h3>
							<p className="text-muted-foreground text-sm mb-4">Farm tokens across multiple protocols for maximum yield optimization.</p>
							<Button variant="outline" disabled>
								<Target className="size-4 mr-2" />
								Start Farming
							</Button>
						</Card>
					</div>
				);

			default:
				return (
					<div className="px-4">
						<Card className="p-8 text-center">
							<p className="text-muted-foreground">Feature not available yet</p>
						</Card>
					</div>
				);
		}
	};

	const totalCurrentlyEarning = earningTokens.reduce((sum, token) => {
		return sum + (token.amount * parseFloat(token.apy)) / 100;
	}, 0);

	const totalEarningsLast30Days = earningTokens.reduce((sum, token) => {
		return sum + parseFloat(token.actualEarningsThisMonth || "0");
	}, 0);

	return (
		<div className="space-y-6">
			{/* Updated Earning Banner */}
			<Card className="mx-4 bg-gradient-to-br from-green-600 to-emerald-700 text-white border-0">
				<CardContent className="p-6">
					<div className="grid grid-cols-2 gap-4">
						<div>
							<p className="text-green-100 text-sm">Total Currently Earning</p>
							<p className="text-xl">${totalCurrentlyEarning.toFixed(2)}</p>
						</div>
						<div>
							<p className="text-green-100 text-sm">Earnings Last 30 Days</p>
							<div className="flex items-center text-green-300">
								<span className="text-xl">${totalEarningsLast30Days.toFixed(2)}</span>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Category Selection with Horizontal Scroll */}
			<div className="px-4">
				<div className="flex space-x-2 overflow-x-auto pb-2">
					{earnCategories.map((category) => (
						<Button key={category.id} variant="outline" size="sm" className={`flex items-center space-x-2 whitespace-nowrap ${stateValues.selectedEarnType === category.id ? "bg-blue-600 text-white border-blue-600" : ""}`} onClick={() => stateSetters.setSelectedEarnType(category.id)}>
							{category.icon}
							<span>{category.name}</span>
						</Button>
					))}
				</div>
			</div>

			{/* Dynamic Content Based on Selected Category */}
			{renderEarnCategoryContent()}
		</div>
	);
}

export default EarnContent;
