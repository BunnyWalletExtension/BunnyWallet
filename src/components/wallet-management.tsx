import "./styles/wallet-management.css";
import { useSelector } from "react-redux";
import * as img_lib from "../img/index";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { changeIndexWallet, changeWallets } from "../redux/slices/walletsSlice";
import { Button } from "./ui/button";

function WalletManagement({ setActiveTab }) {
	const [editIndex, setEditIndex] = useState(-1);
	const wallets = useSelector((state: any) => state.wallets.value);
	const indexWallet = useSelector((state: any) => state.wallets.indexWallet);
	const dispatch = useDispatch();

	const removeWallet = (index: number) => () => {
		if (indexWallet >= index) {
			let newIndex = indexWallet - 1;
			if (newIndex < 0 && wallets.length > 1) {
				newIndex = 0;
			}
			dispatch(changeIndexWallet(newIndex));
			chrome.storage.local.set({ indexWallet: newIndex }, () => {});
		}
		const newWallets = wallets.filter((_: any, i: any) => i !== index);
		dispatch(changeWallets(newWallets));
		chrome.storage.local.set({ wallets: newWallets }, () => {});
	};

	return (
		<div className="wallet-management">
			<Button className="back-button" variant="ghost" onClick={() => setActiveTab("assets")}>
				← Back
			</Button>
			<div className="accounts-list">
				{wallets.map((item: any, index: number) => (
					<div className="account-item">
						<div className="account-item-row-1">
							<div className="wallet-index">{"Wallet " + (index + 1).toString()}</div>
							<div className="wallet-type">{item.type}</div>
						</div>
						<div className="account-item-row-2" style={{ border: indexWallet === index ? "2px solid #006400" : "none" }}>
							<div style={{ color: "gray" }}>=</div>
							<div>{item.name}</div>
							{indexWallet === index && <div className="selected-icon">Selected</div>}
							<div className="wrap-end">
								<div className="wrap-edit-options" onClick={() => setEditIndex(index === editIndex ? -1 : index)}>
									{editIndex === index && (
										<div className="edit-options">
											<div
												className="edit-option"
												onClick={() => {
													if (indexWallet !== index) {
														dispatch(changeIndexWallet(index));
														chrome.storage.local.set({ indexWallet: index }, () => {});
													}
												}}
											>
												Choose wallet
											</div>
											<div className="edit-option">View Secret Phase</div>
											<div className="edit-option">Change Wallet Name</div>
											<div className="edit-option" onClick={removeWallet(index)}>
												Remove wallet
											</div>
										</div>
									)}
									<img className="edit-icon" src={img_lib.dot3} />
								</div>
							</div>
						</div>
					</div>
				))}
			</div>
			<div
				className="add-wallet-button"
				onClick={() => {
					setActiveTab("add-wallet");
				}}
			>
				Add Wallet
			</div>
		</div>
	);
}

export default WalletManagement;
