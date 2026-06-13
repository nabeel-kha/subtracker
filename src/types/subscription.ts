export type BillingCycle = 'weekly' | 'monthly' | 'yearly';

export interface Subscription {
  id: string;
  name: string;
  /** Cost per billing cycle, in major currency units (e.g. 9.99). */
  amount: number;
  billingCycle: BillingCycle;
  /** ISO date with no time component, e.g. "2026-07-01". */
  nextDueDate: string;
  category?: string;
  notes?: string;
  /** How many days before the due date the reminder fires. */
  reminderDaysBefore: number;
  /** Identifier of the scheduled local notification, if one exists. */
  notificationId?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** The subset of fields the user edits in the add/edit form. */
export type SubscriptionDraft = Pick<
  Subscription,
  'name' | 'amount' | 'billingCycle' | 'nextDueDate' | 'category' | 'notes' | 'reminderDaysBefore'
>;

export const BILLING_CYCLES: BillingCycle[] = ['weekly', 'monthly', 'yearly'];

export const CATEGORY_OPTIONS = [
  'Streaming',
  'Music',
  'Software',
  'Utilities',
  'Insurance',
  'Fitness',
  'News',
  'Gaming',
  'Other',
] as const;
