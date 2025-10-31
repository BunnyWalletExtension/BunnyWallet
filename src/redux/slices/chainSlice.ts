import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface ChainState {
  curr: string;
  rpc: string;
}

const initialState: ChainState = {
  curr: 'Solana',
  // rpc: 'https://api.devnet.solana.com',
  rpc: 'https://kecks-bombe-cams.txtx.network:8899/',
};

const currToRpc: any = {
  // "Solana": 'https://api.devnet.solana.com',
  "Solana": 'https://kecks-bombe-cams.txtx.network:8899/',
};

const chainSlice = createSlice({
  name: 'chain',
  initialState,
  reducers: {
    changeCurrentChain: (state, action: PayloadAction<string>) => {
      state.curr = action.payload;
      state.rpc = currToRpc[action.payload];
    }
  },
});

export const { changeCurrentChain } = chainSlice.actions;
export default chainSlice.reducer;
