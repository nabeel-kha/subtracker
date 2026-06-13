import { BillingCycle, Subscription } from '@/types/subscription';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Parse an ISO "YYYY-MM-DD" string into a local Date at midnight. */
export function parseDateOnly(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Format a Date as a local "YYYY-MM-DD" string (drops the time component). */
export function toDateOnly(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Today as a local "YYYY-MM-DD" string. */
export function todayISO(): string {
  return toDateOnly(new Date());
}

/** Advance an ISO date by exactly one billing cycle. */
export function addCycle(iso: string, cycle: BillingCycle): string {
  const date = parseDateOnly(iso);
  switch (cycle) {
    case 'weekly':
      date.setDate(date.getDate() + 7);
      break;
    case 'monthly':
      date.setMonth(date.getMonth() + 1);
      break;
    case 'yearly':
      date.setFullYear(date.getFullYear() + 1);
      break;
  }
  return toDateOnly(date);
}

/** Roll a due date forward by whole cycles until it is today or later. */
export function rollForwardToFuture(iso: string, cycle: BillingCycle, today = new Date()): string {
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let next = iso;
  let guard = 0;
  while (parseDateOnly(next).getTime() < todayStart.getTime() && guard < 1200) {
    next = addCycle(next, cycle);
    guard += 1;
  }
  return next;
}

/** Normalize a subscription's cost to its monthly-equivalent value. */
export function monthlyAmount(sub: Pick<Subscription, 'amount' | 'billingCycle'>): number {
  switch (sub.billingCycle) {
    case 'weekly':
      return (sub.amount * 52) / 12;
    case 'monthly':
      return sub.amount;
    case 'yearly':
      return sub.amount / 12;
  }
}

/** Whole days from today until the given ISO date (negative if in the past). */
export function daysUntil(iso: string, today = new Date()): number {
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const target = parseDateOnly(iso);
  return Math.round((target.getTime() - todayStart.getTime()) / MS_PER_DAY);
}

export function cycleLabel(cycle: BillingCycle): string {
  return { weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' }[cycle];
}

/** Short per-cycle suffix, e.g. "/mo". */
export function cycleSuffix(cycle: BillingCycle): string {
  return { weekly: '/wk', monthly: '/mo', yearly: '/yr' }[cycle];
}

/** Human label for how soon a due date is, e.g. "Due in 3 days". */
export function dueLabel(iso: string): string {
  const days = daysUntil(iso);
  if (days < 0) return `Overdue by ${Math.abs(days)}d`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
}
