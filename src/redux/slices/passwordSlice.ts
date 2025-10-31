import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface PasswordState {
  plaintext: string;
  ciphertext: string;
}

const initialState: PasswordState = {
  plaintext: '',
  ciphertext: '',
};

const passwordSlice = createSlice({
  name: 'password',
  initialState,
  reducers: {
    changePasswordPlaintext(state, action: PayloadAction<string>) {
      state.plaintext = action.payload;
    },
    changePasswordCiphertext(state, action: PayloadAction<string>) {
      state.ciphertext = action.payload;
    }
  },
});

export const { changePasswordPlaintext, changePasswordCiphertext } = passwordSlice.actions;
export default passwordSlice.reducer;
