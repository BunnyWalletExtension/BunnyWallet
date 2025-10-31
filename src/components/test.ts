// // Smart Wallet assets (only deposited assets)
// const smartWalletAssets = stateValues.hasDepositedToSmartWallet ? cryptoAssets.filter((asset) => stateValues.depositedAssetIds.includes(asset.id)) : [];

// // Current assets based on wallet type
// const currentAssets = stateValues.selectedWalletType.id === "smart" ? smartWalletAssets : regularWalletAssets;

// const totalBalance = currentAssets.reduce((sum, asset) => sum + asset.balance * asset.price, 0);

// const formatCurrency = (amount: number) => {
//   return new Intl.NumberFormat("vi-VN", {
//     style: "currency",
//     currency: "USD",
//   }).format(amount);
// };

// const formatCrypto = (amount: number, decimals = 4) => {
//   return amount.toFixed(decimals);
// };

// const filteredChains = chains.filter((chain) => chain.name.toLowerCase().includes(stateValues.searchQuery.toLowerCase()));

// const handleChainSelect = (chain: any) => {
//   stateSetters.setSelectedChain(chain);
//   stateSetters.setIsChainModalOpen(false);
// };

// const handleWalletTypeSelect = (walletType: any) => {
//   stateSetters.setSelectedWalletType(walletType);
//   stateSetters.setIsWalletTypeModalOpen(false);

//   // Reset deposit status when switching wallet types
//   if (walletType.id === "regular") {
//     stateSetters.setHasDepositedToSmartWallet(false);
//     stateSetters.setDepositedAssetIds([]);
//   }
// };

// const handleTokenClick = (token: any) => {
//   if (!stateValues.isProEarn) {
//     stateSetters.setSelectedToken(token);
//     stateSetters.setIsProtocolModalOpen(true);
//   }
// };

// const handleProtocolSelect = (protocol: any) => {
//   if (stateValues.selectedToken?.currentProtocol && stateValues.selectedToken.currentProtocol !== protocol.id) {
//     // Token is already earning in a different protocol, show confirmation
//     stateSetters.setPendingProtocol(protocol);
//     stateSetters.setIsProtocolChangeModalOpen(true);
//     stateSetters.setIsProtocolModalOpen(false);
//   } else {
//     // Direct protocol selection
//     console.log(`Selected protocol ${protocol.name} for token ${stateValues.selectedToken?.symbol}`);

//     // Update the token with the selected protocol
//     if (stateValues.selectedToken) {
//       const tokenIndex = earningTokens.findIndex((t) => t.id === stateValues.selectedToken.id);
//       if (tokenIndex !== -1) {
//         earningTokens[tokenIndex].currentProtocol = protocol.id;
//         earningTokens[tokenIndex].apy = protocol.apy;
//         // Calculate estimated monthly earning based on balance and APY
//         const monthlyEarning = ((earningTokens[tokenIndex].amount * parseFloat(protocol.apy)) / 100 / 12).toFixed(2);
//         earningTokens[tokenIndex].earning = monthlyEarning;
//       }
//     }

//     stateSetters.setIsProtocolModalOpen(false);
//     stateSetters.setSelectedToken(null);
//   }
// };

// const confirmProtocolChange = () => {
//   console.log(`Switching from ${stateValues.selectedToken?.currentProtocol} to ${stateValues.pendingProtocol.name} for token ${stateValues.selectedToken?.symbol}`);

//   // Update the token with the new protocol
//   if (stateValues.selectedToken && stateValues.pendingProtocol) {
//     const tokenIndex = earningTokens.findIndex((t) => t.id === stateValues.selectedToken.id);
//     if (tokenIndex !== -1) {
//       earningTokens[tokenIndex].currentProtocol = stateValues.pendingProtocol.id;
//       earningTokens[tokenIndex].apy = stateValues.pendingProtocol.apy;
//       // Calculate new monthly earning
//       const monthlyEarning = ((earningTokens[tokenIndex].amount * parseFloat(stateValues.pendingProtocol.apy)) / 100 / 12).toFixed(2);
//       earningTokens[tokenIndex].earning = monthlyEarning;
//     }
//   }

//   stateSetters.setIsProtocolChangeModalOpen(false);
//   stateSetters.setPendingProtocol(null);
//   stateSetters.setSelectedToken(null);
// };

// const cancelProtocolChange = () => {
//   stateSetters.setIsProtocolChangeModalOpen(false);
//   stateSetters.setPendingProtocol(null);
//   stateSetters.setSelectedToken(null);
// };

// // Get current protocol info for a token
// const getCurrentProtocol = (token: any) => {
//   if (!token || !token.currentProtocol) return null;
//   return availableProtocols.find((p) => p.id === token.currentProtocol);
// };

// // Handle airdrop events
// const handleAirdropClick = (airdrop: any) => {
//   stateSetters.setSelectedAirdrop(airdrop);
//   stateSetters.setIsAirdropModalOpen(true);
// };

// const joinAirdrop = () => {
//   console.log(`Joining airdrop: ${stateValues.selectedAirdrop?.title}`);
//   stateSetters.setIsAirdropModalOpen(false);
//   stateSetters.setSelectedAirdrop(null);
// };

// // Filter airdrops based on status
// const filteredAirdrops = airdropEvents.filter((airdrop) => {
//   if (stateValues.airdropFilter === "all") return true;
//   return airdrop.status === stateValues.airdropFilter;
// });

// // Filter notifications
// const filteredNotifications = notifications.filter((notification) => {
//   if (stateValues.notificationFilter === "all") return true;
//   if (stateValues.notificationFilter === "unread") return !notification.isRead;
//   return notification.type === stateValues.notificationFilter;
// });

// // Count unread notifications
// const unreadCount = notifications.filter((n) => !n.isRead).length;

// // Handle notification actions
// const handleNotificationAction = (notification: any) => {
//   console.log(`Action: ${notification.action} for ${notification.title}`);
//   if (notification.action === "claim") {
//     // Handle airdrop claim
//     console.log(`Claiming ${notification.amount}`);
//   }
//   // Mark as read
//   notification.isRead = true;
// };

// const markAllAsRead = () => {
//   notifications.forEach((n) => (n.isRead = true));
// };

// // Handle adding tokens to earn
// const handleAddTokenToEarn = () => {
//   if (!stateValues.isProEarn) {
//     stateSetters.setIsAddTokenModalOpen(true);
//   }
// };

// const handleAssetSelectForEarn = (asset: any) => {
//   stateSetters.setSelectedAssetToAdd(asset);
//   stateSetters.setIsAddTokenModalOpen(false);

//   // Create a new earning token from the selected asset
//   const newToken = {
//     id: `${asset.id}-earning`,
//     name: asset.name,
//     symbol: asset.symbol,
//     amount: asset.balance,
//     apy: "0",
//     earning: "0",
//     icon: asset.icon,
//     color: "from-gray-500 to-gray-600",
//     currentProtocol: null,
//   };

//   // Add to earning tokens if not already exists
//   const existingIndex = earningTokens.findIndex((t) => t.symbol === asset.symbol);
//   if (existingIndex === -1) {
//     earningTokens.push(newToken as any);
//   }

//   // Open protocol selection for the new token
//   stateSetters.setSelectedToken(newToken);
//   stateSetters.setIsProtocolModalOpen(true);
// };

// // Get available assets that can be added to earn (not already earning)
// const getAvailableAssetsForEarn = () => {
//   return cryptoAssets.filter((asset) => {
//     return !earningTokens.some((token) => token.symbol === asset.symbol);
//   });
// };

// // Check if Smart Wallet is required for features
// const checkSmartWalletRequired = (tab: string) => {
//   if ((tab === "earn" || tab === "airdrops") && stateValues.selectedWalletType.id !== "smart") {
//     stateSetters.setIsSmartWalletRequiredModalOpen(true);
//     return false;
//   }
//   return true;
// };

// // Handle tab change with Smart Wallet check
// const handleTabChange = (tab: string) => {
//   if (checkSmartWalletRequired(tab)) {
//     stateSetters.setActiveTab(tab);
//   }
// };

// // Handle create Smart Wallet
// const handleCreateSmartWallet = () => {
//   const smartWallet = walletTypes.find((w) => w.id === "smart");
//   if (smartWallet) {
//     stateSetters.setSelectedWalletType(smartWallet);
//   }
//   stateSetters.setIsSmartWalletRequiredModalOpen(false);
//   // Then navigate to the requested tab
// };

// const handleTokenSelect = (token: any, isFromToken: boolean) => {
//   if (isFromToken) {
//     stateSetters.setFromToken(token);
//     stateSetters.setIsFromTokenModalOpen(false);
//   } else {
//     stateSetters.setToToken(token);
//     stateSetters.setIsToTokenModalOpen(false);
//   }
//   stateSetters.setSwapAmount(""); // Clear amount when changing tokens
// };

// const getAvailableTokensForSwap = (isFromToken: boolean) => {
//   // For 'to' token, exclude the currently selected 'from' token
//   if (!isFromToken) {
//     return swapTokens.filter((token) => token.id !== stateValues.fromToken.id);
//   }
//   // For 'from' token, return all tokens
//   return swapTokens;
// };

// // Deposit functions
// const handleDepositToSmartWallet = () => {
//   stateSetters.setSelectedAssetsToDeposit([]); // Reset selections
//   stateSetters.setIsDepositModalOpen(true);
// };

// const handleAssetSelectionToggle = (assetId: string) => {
//   stateSetters.setSelectedAssetsToDeposit((prev) => (prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]));
// };

// const handleSelectAllAssets = () => {
//   if (stateValues.selectedAssetsToDeposit.length === regularWalletAssets.length) {
//     stateSetters.setSelectedAssetsToDeposit([]);
//   } else {
//     stateSetters.setSelectedAssetsToDeposit(regularWalletAssets.map((asset) => asset.id));
//   }
// };

// const getSelectedAssets = () => {
//   return regularWalletAssets.filter((asset) => stateValues.selectedAssetsToDeposit.includes(asset.id));
// };

// const getTotalSelectedValue = () => {
//   return getSelectedAssets().reduce((sum, asset) => sum + asset.balance * asset.price, 0);
// };

// const confirmDeposit = () => {
//   const selectedAssets = getSelectedAssets();
//   console.log(
//     "Depositing assets to Smart Wallet:",
//     selectedAssets.map((a) => a.symbol)
//   );

//   // Update deposited assets list
//   stateSetters.setDepositedAssetIds((prev) => [...new Set([...prev, ...stateValues.selectedAssetsToDeposit])]);
//   stateSetters.setHasDepositedToSmartWallet(true);
//   stateSetters.setIsDepositModalOpen(false);
//   stateSetters.setSelectedAssetsToDeposit([]);
// };

// const handlePercentageSelect = (percentage: number) => {
//   const amount = ((stateValues.fromToken.balance * percentage) / 100).toString();
//   stateSetters.setSwapAmount(amount);
// };

// const calculateUsdValue = (amount: string, token: any) => {
//   if (!amount || amount === "0") return "0";
//   return (parseFloat(amount) * token.usdValue).toFixed(2);
// };

// const calculateSwapOutput = () => {
//   if (!stateValues.swapAmount || stateValues.swapAmount === "0") return "0";
//   // Simple conversion rate based on USD values for demo
//   const rate = stateValues.fromToken.usdValue / stateValues.toToken.usdValue;
//   const outputAmount = parseFloat(stateValues.swapAmount) * rate;
//   return outputAmount.toFixed(6);
// };

// const handleSwapTokens = () => {
//   const temp = stateValues.fromToken;
//   stateSetters.setFromToken(stateValues.toToken);
//   stateSetters.setToToken(temp);
//   stateSetters.setSwapAmount(""); // Clear amount when swapping tokens
// };

// const hasSwapAmount = () => {
//   return stateValues.swapAmount && parseFloat(stateValues.swapAmount) > 0;
// };

// const handleSwapExecute = () => {
//   console.log("Executing swap:", {
//     from: stateValues.fromToken.symbol,
//     to: stateValues.toToken.symbol,
//     amount: stateValues.swapAmount,
//     sendToAnotherWallet: stateValues.sendToAnotherWallet,
//   });
// };