import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SettingsState {
  /** Default number of days before a renewal to remind the user. */
  defaultReminderDays: number;
  /** ISO 4217 currency code used for display, e.g. "USD". */
  currency: string;
}

const initialState: SettingsState = {
  defaultReminderDays: 3,
  currency: 'USD',
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setDefaultReminderDays(state, action: PayloadAction<number>) {
      state.defaultReminderDays = action.payload;
    },
    setCurrency(state, action: PayloadAction<string>) {
      state.currency = action.payload;
    },
  },
});

export const { setDefaultReminderDays, setCurrency } = settingsSlice.actions;
export default settingsSlice.reducer;
