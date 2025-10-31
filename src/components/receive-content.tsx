import { useState } from "react";
import { Copy, QrCode, Search, Star } from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { chains } from "../config/const";
import * as img_lib from "../img/index";

function ReceiveContent({ selectedChain }) {
	const [chainSearchQuery, setChainSearchQuery] = useState("");

	const receiveChains = [
		...chains,
		{
			id: "injective",
			name: "Injective",
			icon: img_lib.logo_injective,
			color: "from-cyan-500 to-blue-500",
			address: "inj1a4vtqx2...ff28fm",
			balance: "$0.96",
			isFavorite: false,
		},
	];

	const filteredReceiveChains = receiveChains.filter((chain) => chain.name.toLowerCase().includes(chainSearchQuery.toLowerCase()));

	const handleCopyAddress = (address: string) => {
		navigator.clipboard.writeText(address);
		console.log(`Copied address: ${address}`);
	};

	const handleShowQR = (chain: any) => {
		console.log(`Show QR for ${chain.name}: ${chain.address}`);
	};

	return (
		<div className="space-y-4">
			{/* Header */}
			<div className="flex items-center justify-center px-4 pt-4">
				<h2>Receive</h2>
			</div>

			{/* Search Bar */}
			<div className="px-4">
				<div className="relative">
					<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 size-4" />
					<Input placeholder="Search for a chain" value={chainSearchQuery} onChange={(e) => setChainSearchQuery(e.target.value)} className="pl-10 bg-white border-2 border-purple-200 rounded-2xl focus:border-purple-400" />
				</div>
			</div>

			{/* Chains List */}
			<div className="px-4 space-y-3">
				{filteredReceiveChains.map((chain) => (
					<div key={chain.id} className="flex items-center justify-between p-3 bg-white rounded-lg hover:bg-gray-50 transition-colors">
						<div className="flex items-center space-x-3">
							<img style={{ height: "40px" }} src={chain.icon} />
							<div>
								<p className="font-medium">{chain.name}</p>
								<div className="flex items-center space-x-1">
									<p className="text-sm text-gray-500">{chain.address.slice(0, 4) + ".." + chain.address.slice(-4)}</p>
									<span className="text-gray-400">•</span>
									<p className="text-sm font-medium">{chain.balance}</p>
								</div>
							</div>
						</div>

						<div className="flex items-center space-x-2">
							<Button variant="ghost" size="icon" className="size-8 hover:bg-gray-100" onClick={() => handleCopyAddress(chain.address || "")}>
								<Copy className="size-4 text-gray-500" />
							</Button>
							<Button variant="ghost" size="icon" className="size-8 hover:bg-gray-100" onClick={() => handleShowQR(chain)}>
								<QrCode className="size-4 text-gray-500" />
							</Button>
							<Button variant="ghost" size="icon" className="size-8 hover:bg-gray-100">
								<Star className={`size-4 ${chain === selectedChain ? "fill-yellow-400 text-yellow-400" : "text-gray-400"}`} />
							</Button>
						</div>
					</div>
				))}

				{filteredReceiveChains.length === 0 && (
					<Card className="p-8 text-center">
						<div className="flex flex-col items-center space-y-3">
							<div className="size-16 bg-gray-100 rounded-full flex items-center justify-center">
								<Search className="size-8 text-gray-400" />
							</div>
							<div>
								<h4 className="font-medium">No chains found</h4>
								<p className="text-sm text-muted-foreground">Try adjusting your search query</p>
							</div>
						</div>
					</Card>
				)}
			</div>
		</div>
	);
}

export default ReceiveContent;
