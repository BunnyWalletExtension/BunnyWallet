import { Bell, ChevronRight, Eye, Settings, Shield, User, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Switch } from "./ui/switch";

function SettingsContent({ stateValues, stateSetters }: { stateValues: any; stateSetters: any }) {
	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between px-4 pt-4">
				<h2>Settings</h2>
				<div></div>
			</div>

			{/* Settings Sections */}
			<div className="px-4 space-y-4">
				{/* Account Section */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Account</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<User className="size-5 text-gray-500" />
								<div>
									<p className="font-medium">Profile</p>
									<p className="text-sm text-muted-foreground">Manage your account details</p>
								</div>
							</div>
							<ChevronRight className="size-4 text-gray-400" />
						</div>

						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<Shield className="size-5 text-gray-500" />
								<div>
									<p className="font-medium">Security</p>
									<p className="text-sm text-muted-foreground">Password and 2FA settings</p>
								</div>
							</div>
							<ChevronRight className="size-4 text-gray-400" />
						</div>
					</CardContent>
				</Card>

				{/* Preferences Section */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Preferences</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<Bell className="size-5 text-gray-500" />
								<div>
									<p className="font-medium">Notifications</p>
									<p className="text-sm text-muted-foreground">Configure alert preferences</p>
								</div>
							</div>
							<Switch />
						</div>

						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<Eye className="size-5 text-gray-500" />
								<div>
									<p className="font-medium">Hide Balances</p>
									<p className="text-sm text-muted-foreground">Hide amounts by default</p>
								</div>
							</div>
							<Switch checked={stateValues.hideBalance} onCheckedChange={stateSetters.setHideBalance} />
						</div>
					</CardContent>
				</Card>

				{/* Support Section */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Support</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<Settings className="size-5 text-gray-500" />
								<div>
									<p className="font-medium">Help Center</p>
									<p className="text-sm text-muted-foreground">Get help and support</p>
								</div>
							</div>
							<ChevronRight className="size-4 text-gray-400" />
						</div>

						<div className="flex items-center justify-between">
							<div className="flex items-center space-x-3">
								<Users className="size-5 text-gray-500" />
								<div>
									<p className="font-medium">Contact Us</p>
									<p className="text-sm text-muted-foreground">Reach out to our team</p>
								</div>
							</div>
							<ChevronRight className="size-4 text-gray-400" />
						</div>
					</CardContent>
				</Card>

				{/* App Info */}
				<Card>
					<CardContent className="pt-6">
						<div className="text-center space-y-2">
							<p className="text-sm text-muted-foreground">Crypto Wallet App</p>
							<p className="text-xs text-muted-foreground">Version 1.0.0</p>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	);
}

export default SettingsContent;
