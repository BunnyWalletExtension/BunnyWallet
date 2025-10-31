import { Search } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { airdropEvents } from "../config/const";

function AirdropsContent({ stateValues, stateSetters }: { stateValues: any; stateSetters: any }) {
	const filteredAirdrops = airdropEvents.filter((airdrop) => {
		if (stateValues.airdropFilter === "all") return true;
		return airdrop.status === stateValues.airdropFilter;
	});

	const handleAirdropClick = (airdrop: any) => {
		stateSetters.setSelectedAirdrop(airdrop);
		stateSetters.setIsAirdropModalOpen(true);
	};

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between px-4 pt-4">
				<h2>Airdrop Events</h2>
				<Button variant="ghost" size="icon">
					<Search className="size-5" />
				</Button>
			</div>

			{/* Total Airdrop Earnings Banner */}
			<Card className="mx-4 bg-gradient-to-br from-purple-600 to-pink-700 text-white border-0">
				<CardContent className="p-6">
					<div className="grid grid-cols-2 gap-4">
						<div>
							<p className="text-purple-100 text-sm">Total Airdrop Earnings</p>
							<p className="text-xl">$324.75</p>
						</div>
						<div>
							<p className="text-purple-100 text-sm">This Month</p>
							<div className="flex items-center text-pink-300">
								<span className="text-xl">$78.20</span>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Filter Tabs */}
			<div className="px-4">
				<div className="flex space-x-2 overflow-x-auto pb-2">
					<Button variant="outline" size="sm" className={`whitespace-nowrap ${stateValues.airdropFilter === "all" ? "bg-blue-600 text-white border-blue-600" : ""}`} onClick={() => stateSetters.setAirdropFilter("all")}>
						All Events
					</Button>
					<Button variant="outline" size="sm" className={`whitespace-nowrap ${stateValues.airdropFilter === "active" ? "bg-blue-600 text-white border-blue-600" : ""}`} onClick={() => stateSetters.setAirdropFilter("active")}>
						Active
					</Button>
					<Button variant="outline" size="sm" className={`whitespace-nowrap ${stateValues.airdropFilter === "upcoming" ? "bg-blue-600 text-white border-blue-600" : ""}`} onClick={() => stateSetters.setAirdropFilter("upcoming")}>
						Upcoming
					</Button>
					<Button variant="outline" size="sm" className={`whitespace-nowrap ${stateValues.airdropFilter === "ended" ? "bg-blue-600 text-white border-blue-600" : ""}`} onClick={() => stateSetters.setAirdropFilter("ended")}>
						Ended
					</Button>
				</div>
			</div>

			{/* Airdrop Events List */}
			<div className="px-4 space-y-4">
				{filteredAirdrops.map((airdrop) => (
					<Card key={airdrop.id} className="overflow-hidden cursor-pointer hover:shadow-md transition-all duration-200" onClick={() => handleAirdropClick(airdrop)}>
						<div className={`h-2 bg-gradient-to-r ${airdrop.gradient}`}></div>
						<div className="p-4">
							<div className="flex items-start justify-between mb-3">
								<div className="flex items-center space-x-3">
									<div className={`size-12 bg-gradient-to-br ${airdrop.gradient} rounded-full flex items-center justify-center text-white text-xl`}>{airdrop.icon}</div>
									<div className="flex-1">
										<h4 className="font-medium">{airdrop.title}</h4>
										<p className="text-sm text-muted-foreground mt-1">{airdrop.description}</p>
									</div>
								</div>
								<Badge variant={airdrop.status === "active" ? "default" : airdrop.status === "upcoming" ? "secondary" : "outline"} className="capitalize">
									{airdrop.status}
								</Badge>
							</div>

							<div className="grid grid-cols-2 gap-4 mb-3">
								<div>
									<p className="text-xs text-muted-foreground">Required</p>
									<p className="text-sm font-medium">
										{airdrop.minimumRequired} {airdrop.tokenRequired}
									</p>
								</div>
								<div>
									<p className="text-xs text-muted-foreground">Reward</p>
									<p className="text-sm font-medium text-green-600">{airdrop.estimatedReward}</p>
								</div>
							</div>

							<div className="space-y-2">
								<div className="flex justify-between text-sm">
									<span>Progress</span>
									<span>
										{airdrop.participants.toLocaleString()} / {airdrop.maxParticipants.toLocaleString()}
									</span>
								</div>
								<div className="w-full bg-gray-200 rounded-full h-2">
									<div className={`h-2 bg-gradient-to-r ${airdrop.gradient} rounded-full transition-all duration-300`} style={{ width: `${airdrop.progress}%` }}></div>
								</div>
							</div>
						</div>
					</Card>
				))}
			</div>
		</div>
	);
}

export default AirdropsContent;
