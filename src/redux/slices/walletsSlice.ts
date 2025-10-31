import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface WalletsState {
  value: Object[];
  pubKeys: String[];
  indexWallet: Number;
  smartWallets: String[];
  bankSmartWallets: String[];
}

const initialState: WalletsState = {
  value: [],
  pubKeys: [],
  indexWallet: -1,
  smartWallets: [],
  bankSmartWallets: [],
};

const walletsSlice = createSlice({
  name: 'wallets',
  initialState,
  reducers: {
    changeWallets(state, action: PayloadAction<Object[]>) {
      state.value = action.payload;
    },
    changePubKeys(state, action: PayloadAction<String[]>) {
      state.pubKeys = action.payload;
    },
    addPubKey(state, action: PayloadAction<String>) {
      state.pubKeys.push(action.payload);
    },
    changeIndexWallet(state, action: PayloadAction<Number>) {
      state.indexWallet = action.payload;
    },
    changeSmartWallets(state, action: PayloadAction<String[]>) {
      state.smartWallets = action.payload;
    },
    addSmartWallet(state, action: PayloadAction<String>) {
      state.smartWallets.push(action.payload);
    },
    changeBankSmartWallets(state, action: PayloadAction<String[]>) {
      state.bankSmartWallets = action.payload;
    },
    addBankSmartWallet(state, action: PayloadAction<String>) {
      state.bankSmartWallets.push(action.payload);
    },
  },
});

export const {
  changeWallets, changePubKeys, addPubKey, changeIndexWallet,
  changeSmartWallets, addSmartWallet,
  changeBankSmartWallets, addBankSmartWallet
} = walletsSlice.actions;
export default walletsSlice.reducer;
