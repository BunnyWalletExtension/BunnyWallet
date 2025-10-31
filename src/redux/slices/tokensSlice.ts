import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface TokensState {
  amounts: Object;
  values: Object;
}

const initialState: TokensState = {
  amounts: {},
  values: {}
};

interface KV {
  key: string,
  value: any,
}

const tokensSlice = createSlice({
  name: 'tokens',
  initialState,
  reducers: {
    resetAmounts(state) {
      state.amounts = {};
    },
    addKVAmounts(state, action: PayloadAction<KV>) {
      state.amounts[action.payload.key] = action.payload.value;
    },
    resetValues(state) {
      state.values = {};
    },
    addKVValues(state, action: PayloadAction<KV>) {
      state.values[action.payload.key] = action.payload.value;
    }
  },
});

export const { resetAmounts, addKVAmounts, resetValues, addKVValues } = tokensSlice.actions;
export default tokensSlice.reducer;
