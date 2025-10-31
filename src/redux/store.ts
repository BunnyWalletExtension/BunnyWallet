import { configureStore } from '@reduxjs/toolkit';
import passwordSlice from './slices/passwordSlice';
import walletsSlice from './slices/walletsSlice';
import chainSlice from './slices/chainSlice';
import txsSlice from './slices/txsSlice';
import tokensSlice from './slices/tokensSlice'

export const store = configureStore({
  reducer: {
    password: passwordSlice,
    wallets: walletsSlice,
    chain: chainSlice,
    txs: txsSlice,
    tokens: tokensSlice,
  },
});
