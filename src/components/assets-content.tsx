import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Bell, Send, Download, TrendingUp, TrendingDown, Eye, EyeOff, Wallet, ChevronDown } from "lucide-react";
import { notifications, regularWalletAssets, symbolToAdress } from "../config/const";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import * as func from "../functions/index";
import { addKVAmounts, addKVValues } from "../redux/slices/tokensSlice";

const chain_to_tokens: any = {
	Solana: ["SOL", "USDC", "USDT"],
};

function AssetsContent({ stateValues, stateSetters }: { stateValues: any; stateSetters: any }) {
	const [pubKey, setPubKey] = useState("");

	const pubKeys = useSelector((state: any) => state.wallets.pubKeys);
	const smartWallets = useSelector((state: any) => state.wallets.smartWallets);
	const bankSmartWallets = useSelector((state: any) => state.wallets.bankSmartWallets);
	const indexWallet = useSelector((state: any) => state.wallets.indexWallet);
	const rpc = useSelector((state: any) => state.chain.rpc);
	const currChain = useSelector((state: any) => state.chain.curr);
	const tokenAmounts = useSelector((state: any) => state.tokens.amounts);
	const tokenValues = useSelector((state: any) => state.tokens.values);

	const dispatch = useDispatch();

	useEffect(() => {
		setPubKey((stateValues.selectedWalletType.id === "smart" ? bankSmartWallets : pubKeys)[indexWallet] ?? "");
	}, [pubKeys, smartWallets, indexWallet, stateValues.selectedWalletType]);

	useEffect(() => {
		if (pubKey === "") return;
		let total = 0;
		stateSetters.setTotalTokenValue(null);
		chain_to_tokens[currChain].map(async (item: any) => {
			const balance = await func.getTokenBalance(item, pubKey, rpc);
			dispatch(addKVAmounts({ key: item, value: balance }));

			if (Number(balance) > 0) console.log(pubKey, item, balance);

			const address_token = symbolToAdress[currChain][item];
			fetch(`https://api.geckoterminal.com/api/v2/simple/networks/solana/token_price/${address_token}`)
				.then((res) => res.json())
				.then((data) => {
					console.log("Get price coingecko: ", address_token, data);
					const value = balance * Number(data.data.attributes.token_prices[address_token]);
					dispatch(addKVValues({ key: item, value: value.toFixed(2) }));

					total += value;
					// stateSetters.setTotalTokenValue(total.toFixed(2));
				})
				.catch((err) => {
					console.log("Fetch data error: ", err);
				});
		});
	}, [pubKey, currChain]);

	// Count unread notifications
	const unreadCount = notifications.filter((n) => !n.isRead).length;

	// Deposit functions
	const handleDepositToSmartWallet = () => {
		stateSetters.setSelectedAssetsToDeposit([]); // Reset selections
		stateSetters.setIsDepositModalOpen(true);
	};

	return (
		<div className="space-y-6">
			{/* Top Navigation Bar */}
			<div className="flex items-center justify-between px-4 pt-4">
				<div className="flex items-center space-x-2">
					{/* Wallet Type Selector */}
					<div className="flex items-center space-x-2 px-3 py-2 bg-white rounded-lg border cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => stateSetters.setIsWalletTypeModalOpen(true)}>
						<div className={`size-6 bg-gradient-to-br ${stateValues.selectedWalletType.gradient} rounded-full flex items-center justify-center text-white`}>{stateValues.selectedWalletType.icon}</div>
						<span className="text-sm">{stateValues.selectedWalletType.name}</span>
						<ChevronDown className="size-3 text-gray-500" />
					</div>
				</div>

				<div className="flex items-center space-x-2">
					<Button variant="ghost" size="icon" className="hover:bg-gray-100 relative" onClick={() => stateSetters.setIsNotificationModalOpen(true)}>
						<Bell className="size-5" />
						{unreadCount > 0 && (
							<div className="absolute -top-1 -right-1 size-5 bg-red-500 rounded-full flex items-center justify-center">
								<span className="text-xs text-white font-medium">{unreadCount > 9 ? "9+" : unreadCount}</span>
							</div>
						)}
					</Button>
					<Avatar className="size-8 cursor-pointer hover:ring-2 hover:ring-blue-500/20 transition-all" onClick={() => stateSetters.setActiveTab("wallet-management")}>
						<AvatarFallback className="text-sm">{`W${indexWallet + 1}`}</AvatarFallback>
					</Avatar>
				</div>
			</div>

			<div className="px-4">
				<div className="flex items-center justify-between p-3 bg-white rounded-lg border cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => stateSetters.setIsChainModalOpen(true)}>
					<div className="flex items-center space-x-3">
						<img style={{ height: "30px" }} src={stateValues.selectedChain.icon} />
						<span>{stateValues.selectedChain.name}</span>
					</div>
					<ChevronDown className="size-4 text-gray-500" />
				</div>
			</div>

			<Card className="mx-4 bg-gradient-to-br from-blue-600 to-purple-700 text-white border-0">
				<CardContent className="p-6">
					<div className="flex items-center justify-between mb-4">
						<div>
							<p className="text-blue-100 text-sm">Total Balance</p>
							<div className="flex items-center space-x-2">
								{stateValues.hideBalance ? <p className="text-2xl">••••••••</p> : <p className="text-2xl">{"$ " + stateValues.totalTokenValue}</p>}
								<Button variant="ghost" size="icon" className="text-white hover:bg-white/20" onClick={() => stateSetters.setHideBalance(!stateValues.hideBalance)}>
									{stateValues.hideBalance ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
								</Button>
							</div>
						</div>
						<div className="text-right">
							<p className="text-blue-100 text-sm">24h</p>
							<div className="flex items-center text-green-300">
								<TrendingUp className="size-4 mr-1" />
								<span>+2.45%</span>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{!(stateValues.selectedWalletType.id === "smart" && /*!stateValues.hasDepositedToSmartWallet*/ Number(stateValues.totalTokenValue) === 0) && (
				<div className="flex gap-4 px-4">
					<Button className="flex-1 bg-blue-600 hover:bg-blue-700" onClick={() => stateSetters.setActiveTab("send")}>
						<Send className="size-4 mr-2" />
						Send
					</Button>
					<Button variant="outline" className="flex-1" onClick={() => stateSetters.setActiveTab("receive")}>
						<Download className="size-4 mr-2" />
						Receive
					</Button>
				</div>
			)}

			<div className="px-4">
				<h3 className="mb-4">Your Assets</h3>

				{stateValues.selectedWalletType.id === "smart" && /*!stateValues.hasDepositedToSmartWallet*/ Number(stateValues.totalTokenValue) === 0 ? (
					<Card className="p-8 text-center">
						<div className="flex flex-col items-center space-y-4">
							<div className="size-16 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
								<Wallet className="size-8 text-white" />
							</div>
							<div>
								<h4 className="font-medium mb-2">Welcome to Smart Wallet!</h4>
								<p className="text-sm text-muted-foreground mb-4">Your Smart Wallet is ready. Deposit your assets from your regular wallet to start earning and accessing advanced features.</p>
							</div>
							<Button onClick={handleDepositToSmartWallet} className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white">
								<Download className="size-4 mr-2" />
								Deposit Assets
							</Button>
						</div>
					</Card>
				) : (
					<div className="space-y-3">
						{regularWalletAssets.map((asset) => (
							<Card key={asset.id} className="p-4">
								<div className="flex items-center justify-between">
									<div className="flex items-center space-x-3">
										<img style={{ height: "40px" }} src={asset.icon} />
										<div>
											<p>{asset.name}</p>
											<p className="text-sm text-muted-foreground">{(tokenAmounts[asset.symbol] ?? "") + " " + asset.symbol}</p>
										</div>
									</div>
									<div className="text-right">
										<p>{"$ " + (tokenValues[asset.symbol] ?? "")}</p>
										<div className="flex items-center">
											{asset.change24h > 0 ? <TrendingUp className="size-3 text-green-500 mr-1" /> : <TrendingDown className="size-3 text-red-500 mr-1" />}
											<span className={`text-sm ${asset.change24h > 0 ? "text-green-500" : "text-red-500"}`}>
												{asset.change24h > 0 ? "+" : ""}
												{asset.change24h}%
											</span>
										</div>
									</div>
								</div>
							</Card>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

export default AssetsContent;
