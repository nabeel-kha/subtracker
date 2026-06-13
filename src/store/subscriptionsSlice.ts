import { createSelector, createSlice, PayloadAction } from '@reduxjs/toolkit';

import { monthlyAmount } from '@/lib/billing';
import type { RootState } from '@/store';
import { Subscription } from '@/types/subscription';

export interface SubscriptionsState {
  items: Subscription[];
}

const initialState: SubscriptionsState = {
  items: [],
};

const subscriptionsSlice = createSlice({
  name: 'subscriptions',
  initialState,
  reducers: {
    addSubscription(state, action: PayloadAction<Subscription>) {
      state.items.push(action.payload);
    },
    updateSubscription(state, action: PayloadAction<Subscription>) {
      const idx = state.items.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) state.items[idx] = action.payload;
    },
    deleteSubscription(state, action: PayloadAction<string>) {
      state.items = state.items.filter((s) => s.id !== action.payload);
    },
    setNotificationId(
      state,
      action: PayloadAction<{ id: string; notificationId: string | null }>,
    ) {
      const sub = state.items.find((s) => s.id === action.payload.id);
      if (sub) sub.notificationId = action.payload.notificationId;
    },
  },
});

export const { addSubscription, updateSubscription, deleteSubscription, setNotificationId } =
  subscriptionsSlice.actions;

export default subscriptionsSlice.reducer;

/* ----------------------------- Selectors ----------------------------- */

export const selectSubscriptions = (state: RootState) => state.subscriptions.items;

/** Subscriptions sorted by next due date (soonest first). */
export const selectUpcoming = createSelector(selectSubscriptions, (items) =>
  [...items].sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate)),
);

/** Total monthly-equivalent spend across all subscriptions. */
export const selectMonthlyTotal = createSelector(selectSubscriptions, (items) =>
  items.reduce((sum, s) => sum + monthlyAmount(s), 0),
);
