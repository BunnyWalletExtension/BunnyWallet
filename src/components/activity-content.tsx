import { Clock, Download, Gift, Plus, Send, Settings, Shield } from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { recentTransactions } from "../config/const";

function ActivityContent({ stateValues, stateSetters }: { stateValues: any; stateSetters: any }) {
	const allTransactions = [
		...recentTransactions,
		{
			id: 3,
			type: "send",
			asset: "BTC",
			amount: 0.0025,
			timestamp: "1 day ago",
			status: "completed",
		},
		{
			id: 4,
			type: "send",
			asset: "ETH",
			amount: 1.5,
			timestamp: "2 days ago",
			status: "completed",
		},
		{
			id: 5,
			type: "receive",
			asset: "SOL",
			amount: 25,
			timestamp: "3 days ago",
			status: "completed",
		},
		{
			id: 6,
			type: "stake",
			asset: "ETH",
			amount: 2.0,
			timestamp: "5 days ago",
			status: "completed",
		},
		{
			id: 7,
			type: "airdrop",
			asset: "USDT",
			amount: 75,
			timestamp: "1 week ago",
			status: "completed",
		},
	];

	const filteredTransactions = allTransactions.filter((tx) => {
		if (stateValues.activityFilter === "all") return true;
		return tx.type === stateValues.activityFilter;
	});

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between px-4 pt-4">
				<h2>Activity</h2>
				<Button variant="ghost" size="icon">
					<Settings className="size-5" />
				</Button>
			</div>

			{/* Filter Options */}
			<div className="px-4">
				<div className="flex space-x-2 overflow-x-auto pb-2">
					<Button variant="outline" size="sm" className={`whitespace-nowrap ${stateValues.activityFilter === "all" ? "bg-blue-600 text-white border-blue-600" : ""}`} onClick={() => stateSetters.setActivityFilter("all")}>
						All
					</Button>
					<Button variant="outline" size="sm" className={`whitespace-nowrap ${stateValues.activityFilter === "send" ? "bg-blue-600 text-white border-blue-600" : ""}`} onClick={() => stateSetters.setActivityFilter("send")}>
						Sent
					</Button>
					<Button variant="outline" size="sm" className={`whitespace-nowrap ${stateValues.activityFilter === "receive" ? "bg-blue-600 text-white border-blue-600" : ""}`} onClick={() => stateSetters.setActivityFilter("receive")}>
						Received
					</Button>
					<Button variant="outline" size="sm" className={`whitespace-nowrap ${stateValues.activityFilter === "stake" ? "bg-blue-600 text-white border-blue-600" : ""}`} onClick={() => stateSetters.setActivityFilter("stake")}>
						Staking
					</Button>
					<Button variant="outline" size="sm" className={`whitespace-nowrap ${stateValues.activityFilter === "airdrop" ? "bg-blue-600 text-white border-blue-600" : ""}`} onClick={() => stateSetters.setActivityFilter("airdrop")}>
						Airdrops
					</Button>
				</div>
			</div>

			{/* All Transactions */}
			<div className="px-4">
				<div className="space-y-3">
					{filteredTransactions.map((tx) => (
						<Card key={tx.id} className="p-4">
							<div className="flex items-center justify-between">
								<div className="flex items-center space-x-3">
									<div className={`size-10 rounded-full flex items-center justify-center ${tx.type === "receive" ? "bg-green-100 text-green-600" : tx.type === "send" ? "bg-red-100 text-red-600" : tx.type === "stake" ? "bg-blue-100 text-blue-600" : tx.type === "airdrop" ? "bg-purple-100 text-purple-600" : "bg-gray-100 text-gray-600"}`}>{tx.type === "receive" ? <Download className="size-5" /> : tx.type === "send" ? <Send className="size-5" /> : tx.type === "stake" ? <Shield className="size-5" /> : tx.type === "airdrop" ? <Gift className="size-5" /> : <Plus className="size-5" />}</div>
									<div>
										<p>
											{tx.type === "receive" ? "Received" : tx.type === "send" ? "Sent" : tx.type === "stake" ? "Staked" : tx.type === "airdrop" ? "Airdrop" : "Transaction"} {tx.asset}
										</p>
										<p className="text-sm text-muted-foreground">{tx.timestamp}</p>
									</div>
								</div>
								<div className="text-right">
									<p className={tx.type === "receive" || tx.type === "airdrop" ? "text-green-600" : tx.type === "send" ? "text-red-600" : ""}>
										{tx.type === "receive" || tx.type === "airdrop" ? "+" : tx.type === "send" ? "-" : ""}
										{tx.amount} {tx.asset}
									</p>
									<Badge variant={tx.status === "completed" ? "default" : "secondary"}>{tx.status === "completed" ? "Completed" : "Pending"}</Badge>
								</div>
							</div>
						</Card>
					))}

					{filteredTransactions.length === 0 && (
						<Card className="p-8 text-center">
							<div className="flex flex-col items-center space-y-3">
								<div className="size-16 bg-gray-100 rounded-full flex items-center justify-center">
									<Clock className="size-8 text-gray-400" />
								</div>
								<div>
									<h4 className="font-medium">No transactions found</h4>
									<p className="text-sm text-muted-foreground">No transactions match the selected filter</p>
								</div>
							</div>
						</Card>
					)}
				</div>
			</div>
		</div>
	);
}

export default ActivityContent;
