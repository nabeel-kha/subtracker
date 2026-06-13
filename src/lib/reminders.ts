import { rollForwardToFuture } from '@/lib/billing';
import {
  cancelReminder,
  ensurePermissions,
  hasPermissions,
  scheduleReminder,
} from '@/lib/notifications';
import type { AppDispatch } from '@/store';
import {
  setNotificationId,
  updateSubscription,
} from '@/store/subscriptionsSlice';
import { Subscription } from '@/types/subscription';

/**
 * Cancel any existing reminder for a subscription and schedule a fresh one,
 * prompting for permission if needed. Persists the resulting notification id.
 * Call this after adding or editing a subscription.
 */
export async function syncReminder(sub: Subscription, dispatch: AppDispatch): Promise<void> {
  await cancelReminder(sub.notificationId);

  const granted = await ensurePermissions();
  const newId = granted ? await scheduleReminder(sub) : null;

  dispatch(setNotificationId({ id: sub.id, notificationId: newId }));
}

/**
 * On app launch, roll any past-due dates forward to the next future occurrence
 * and (if permission is already granted) reschedule their reminders. Never
 * prompts for permission at launch.
 */
export async function reconcileOnLaunch(
  items: Subscription[],
  dispatch: AppDispatch,
): Promise<void> {
  const granted = await hasPermissions();

  for (const sub of items) {
    const rolled = rollForwardToFuture(sub.nextDueDate, sub.billingCycle);
    if (rolled === sub.nextDueDate) continue;

    const updated: Subscription = {
      ...sub,
      nextDueDate: rolled,
      updatedAt: new Date().toISOString(),
    };
    dispatch(updateSubscription(updated));

    if (granted) {
      await cancelReminder(sub.notificationId);
      const newId = await scheduleReminder(updated);
      dispatch(setNotificationId({ id: sub.id, notificationId: newId }));
    }
  }
}
