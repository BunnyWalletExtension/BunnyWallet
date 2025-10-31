import "./styles/add-wallet-content.css";
import { useEffect, useState } from "react";
import * as bip39 from "bip39";
import * as img_lib from "../img/index";
import * as func from "../functions/index";
import { useDispatch, useSelector } from "react-redux";
import { changeIndexWallet, changeWallets } from "../redux/slices/walletsSlice";
import nacl from "tweetnacl";
import bs58 from "bs58";
import { Button } from "./ui/button";

const array = {
	3: Array.from({ length: 3 }, (_, i) => i + 1),
	6: Array.from({ length: 6 }, (_, i) => i + 1),
	4: Array.from({ length: 4 }, (_, i) => i + 1),
};

function AddWalletContent({ setActiveTab }) {
	const [step, setStep] = useState(0);
	const [mnemonicLength, setMnemonicLength] = useState(12);
	const [mnemonic, setMnemonic] = useState("");
	const indexWallet = useSelector((state: any) => state.wallets.indexWallet);
	const passwordCipher = useSelector((state: any) => state.password.ciphertext);
	const dispatch = useDispatch();

	useEffect(() => {
		console.log("index wallet ", indexWallet);
	}, [indexWallet]);

	const clickBack = () => {
		if (step === 0) {
			setActiveTab("assets");
		} else {
			setStep(step - 1);
		}
	};

	const changeMnemonicLength = (length: number) => {
		setMnemonicLength(length);
		const mnemonicChars = document.querySelectorAll(".mnemonic-char");
		mnemonicChars.forEach((el) => {
			(el as HTMLInputElement).value = "";
		});
	};

	const pasteWords = (paste: string, index: number) => {
		const words = paste.split(" ");
		words.map((word, i) => {
			const el = document.querySelector(`.mnemonic-char.tt-${index + i}`) as HTMLInputElement;
			if (el) {
				el.value = word;
			}
		});
	};

	const onPasteMnemonic = (e: React.ClipboardEvent<HTMLInputElement>, index: number) => {
		e.preventDefault();
		const paste = e.clipboardData.getData("text");
		pasteWords(paste, index);
	};

	const copyToClipboard = (str: string) => {
		navigator.clipboard
			.writeText(str)
			.then(() => {
				console.log("Mnemonic copied to clipboard:", str);
			})
			.catch((err) => {
				console.error("Failed to copy mnemonic: ", err);
			});
	};

	const notify = (message: string, color: string) => {
		const el = document.querySelector(".notification") as HTMLDivElement;
		if (el) {
			el.textContent = message;
			el.style.color = color;
			el.style.opacity = "1";
			setTimeout(() => {
				el.style.opacity = "0";
			}, 3000);
		}
	};

	const generateMnemonic = () => {
		const mnemonic = bip39.generateMnemonic(mnemonicLength === 12 ? 128 : 256);
		pasteWords(mnemonic, 1);
		copyToClipboard(mnemonic);
		notify("Copied mnemonic to clipboard", "#87F422");
	};

	const validateSolPrivateKey = (pk: string) => {
		try {
			const bytes = bs58.decode(pk);
			if (bytes.length !== 64 && bytes.length !== 32) return false;
			if (bytes.length === 32) {
				nacl.sign.keyPair.fromSeed(bytes);
			} else {
				nacl.sign.keyPair.fromSecretKey(bytes);
			}
			return true;
		} catch {
			return false;
		}
	};

	const onClickNext = () => {
		let words = "";
		if (mnemonicLength < 25) {
			const mnemonicChars = document.querySelectorAll(".mnemonic-char");
			mnemonicChars.forEach((el) => {
				words += (el as HTMLInputElement).value + " ";
			});
			if (bip39.validateMnemonic(words.trim())) {
				setMnemonic(words.trim());
				console.log("Valid mnemonic:", words.trim());
				setStep(step + 1);
			} else {
				notify("Invalid mnemonic", "red");
			}
		} else {
			const privateKeyEl = document.querySelector(".private-key-input");
			words = (privateKeyEl as HTMLInputElement).value;
			if (validateSolPrivateKey(words)) {
				setMnemonic(words);
				console.log("Valid private key:", words);
				setStep(step + 1);
			} else {
				notify("Invalid private key", "red");
			}
		}
	};

	const createNewWallet = () => {
		const nameInput = document.querySelector(".name-wallet-input") as HTMLInputElement;
		const walletName = nameInput.value.trim();
		if (walletName === "") {
			console.log("Please enter a wallet name");
			notify("Please enter a wallet name", "red");
			return;
		}

		func
			.encryptSeed(mnemonic, passwordCipher)
			.then((encryptedData) => {
				const newWallet = {
					name: walletName,
					type: mnemonicLength < 25 ? "mnemonic" : "private key",
					mnemonic: encryptedData,
				};
				chrome.storage.local.get(["wallets"], (result) => {
					let wallets = result.wallets || [];
					wallets.push(newWallet);
					const newIndex = indexWallet + (indexWallet === -1);
					chrome.storage.local.set({ wallets: wallets }, () => {
						chrome.storage.local.set({ indexWallet: newIndex }, () => {
							dispatch(changeIndexWallet(newIndex));
							dispatch(changeWallets(wallets));
							setActiveTab("assets");
						});
					});
				});
			})
			.catch((error) => {
				console.error("Error creating wallet:", error);
				notify("Error creating wallet", "red");
			});
	};

	return (
		<div className="add-wallet-page">
			{(indexWallet !== -1 || step > 0) && (
				<Button className="back-button-1" variant="ghost" onClick={() => setActiveTab("assets")}>
					← Back
				</Button>
			)}
			{step === 0 && (
				<div className="import-mnemonic" style={{ marginTop: `${20 - Number(indexWallet !== -1 || step > 0) * 10}px` }}>
					<div className="import-mnemonic-title">Import your mnemonic or generate new one</div>
					<div className="change-type-key">
						<div
							className="type-key"
							onClick={() => changeMnemonicLength(12)}
							style={{
								backgroundColor: mnemonicLength === 12 ? "#fff" : "#F2F2F6",
								color: mnemonicLength === 12 ? "#006400" : "#8D8B84",
							}}
						>
							12 words
						</div>
						<div
							className="type-key"
							onClick={() => changeMnemonicLength(24)}
							style={{
								backgroundColor: mnemonicLength === 24 ? "#fff" : "#F2F2F6",
								color: mnemonicLength === 24 ? "#006400" : "#8D8B84",
							}}
						>
							24 words
						</div>
						<div
							className="type-key"
							onClick={() => changeMnemonicLength(25)}
							style={{
								backgroundColor: mnemonicLength === 25 ? "#fff" : "#F2F2F6",
								color: mnemonicLength === 25 ? "#006400" : "#8D8B84",
							}}
						>
							Private key
						</div>
					</div>

					<div className="mnemonic-cluster">
						{mnemonicLength < 25 &&
							(array as any)[mnemonicLength / 4].map((item1: any) => {
								return (
									<div className={`row-mnemonic ${item1}`}>
										{array[4].map((item2) => {
											return (
												<div className={`char-cluster ${(item1 - 1) * 4 + item2}`}>
													<div className={`mnemonic-char-index tt-${(item1 - 1) * 4 + item2}`}>{`${(item1 - 1) * 4 + item2}.`}</div>

													<input
														className={`mnemonic-char tt-${(item1 - 1) * 4 + item2}`}
														type="password"
														onFocus={() => {
															const el = document.querySelector(`.mnemonic-char.tt-${(item1 - 1) * 4 + item2}`);
															if (el) {
																(el as any)["type"] = "text";
															}
														}}
														onBlur={() => {
															const el = document.querySelector(`.mnemonic-char.tt-${(item1 - 1) * 4 + item2}`);
															if (el) {
																(el as any)["type"] = "password";
															}
														}}
														onPaste={(e) => onPasteMnemonic(e, (item1 - 1) * 4 + item2)}
													/>
												</div>
											);
										})}
									</div>
								);
							})}

						{mnemonicLength === 25 && <input className="private-key-input" type="password" />}
					</div>

					<div className="notification" style={{ opacity: 0 }} />

					<div className="next-button" onClick={onClickNext}>
						Import
					</div>

					{mnemonicLength < 25 && (
						<div className="gen-mnemonic-button" onClick={generateMnemonic}>
							Generate Mnemonic
						</div>
					)}
				</div>
			)}
			{step === 1 && (
				<div className="create-name-wallet">
					<div className="create-name-wallet-title">Wallet Name</div>
					<input className="name-wallet-input" type="text" placeholder="Your wallet's name" />
					<div className="create-name-wallet-button" onClick={createNewWallet}>
						Add Wallet
					</div>
				</div>
			)}
		</div>
	);
}

export default AddWalletContent;
