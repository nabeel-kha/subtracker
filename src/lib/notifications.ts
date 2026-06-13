import { Platform } from 'react-native';

import { parseDateOnly } from '@/lib/billing';
import { isExpoGo } from '@/lib/env';
import { Subscription } from '@/types/subscription';

export const RENEWALS_CHANNEL_ID = 'renewals';
/** Hour of day (local) the reminder fires. */
const REMINDER_HOUR = 9;

/**
 * Whether reminder notifications are unavailable in this runtime (Expo Go).
 * Consumed by the UI to show an explanatory notice. In a dev/production build
 * this is `false` and notifications run normally.
 */
export const notificationsDisabled = isExpoGo;

/**
 * Lazily load expo-notifications.
 *
 * IMPORTANT: we must NOT statically `import` expo-notifications. Its
 * `DevicePushTokenAutoRegistration.fx` side-effect module registers a push-token
 * listener *at import time*, which THROWS on Android in Expo Go (SDK 53+). A
 * static import would therefore crash the whole app during module evaluation —
 * before any runtime guard could run. By requiring it lazily and only when not
 * in Expo Go, the module factory (and its side-effect) never evaluates in Expo
 * Go, while dev/production builds load and use it normally.
 */
type NotificationsModule = typeof import('expo-notifications');
let cached: NotificationsModule | null = null;
function loadNotifications(): NotificationsModule | null {
  if (isExpoGo) return null;
  if (!cached) cached = require('expo-notifications') as NotificationsModule;
  return cached;
}

let didWarn = false;
function warnOnce() {
  if (!didWarn) {
    didWarn = true;
    console.warn(
      'expo-notifications: reminders are disabled in Expo Go. ' +
        'Use a development build (npx expo run:android) to test notifications.',
    );
  }
}

/** Configure how notifications behave while the app is foregrounded. Call once at startup. */
export function configureNotificationHandler() {
  const N = loadNotifications();
  if (!N) {
    warnOnce();
    return;
  }
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/** Create the Android notification channel. Safe to call repeatedly. */
export async function ensureAndroidChannel(): Promise<void> {
  const N = loadNotifications();
  if (!N) {
    warnOnce();
    return;
  }
  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync(RENEWALS_CHANNEL_ID, {
      name: 'Renewal reminders',
      importance: N.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#208AEF',
    });
  }
}

/** Check whether notification permission is currently granted (never prompts). */
export async function hasPermissions(): Promise<boolean> {
  const N = loadNotifications();
  if (!N) {
    warnOnce();
    return false;
  }
  const settings = await N.getPermissionsAsync();
  return settings.status === 'granted';
}

/** Ensure permission is granted, prompting the user if needed. Returns true if granted. */
export async function ensurePermissions(): Promise<boolean> {
  const N = loadNotifications();
  if (!N) {
    warnOnce();
    return false;
  }
  const settings = await N.getPermissionsAsync();
  if (settings.status === 'granted') return true;
  const request = await N.requestPermissionsAsync();
  return request.status === 'granted';
}

/**
 * The instant a reminder should fire: REMINDER_HOUR on (dueDate - reminderDaysBefore).
 * Returns null when that instant has already passed.
 */
export function reminderDate(
  sub: Pick<Subscription, 'nextDueDate' | 'reminderDaysBefore'>,
  now = new Date(),
): Date | null {
  const fire = parseDateOnly(sub.nextDueDate);
  fire.setDate(fire.getDate() - sub.reminderDaysBefore);
  fire.setHours(REMINDER_HOUR, 0, 0, 0);
  return fire.getTime() > now.getTime() ? fire : null;
}

function reminderBody(sub: Subscription): string {
  const d = sub.reminderDaysBefore;
  const when = d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`;
  return `Your ${sub.name} subscription renews ${when}.`;
}

/**
 * Schedule a one-shot reminder for the subscription's next due date.
 * Assumes permission has already been granted. Returns the notification id,
 * or null if the reminder time is in the past or notifications are disabled.
 */
export async function scheduleReminder(sub: Subscription): Promise<string | null> {
  const N = loadNotifications();
  if (!N) {
    warnOnce();
    return null;
  }

  const fireDate = reminderDate(sub);
  if (!fireDate) return null;

  await ensureAndroidChannel();

  return N.scheduleNotificationAsync({
    content: {
      title: `${sub.name} renews soon`,
      body: reminderBody(sub),
      data: { subscriptionId: sub.id },
    },
    trigger: {
      type: N.SchedulableTriggerInputTypes.DATE,
      date: fireDate,
      channelId: RENEWALS_CHANNEL_ID,
    },
  });
}

/** Cancel a previously scheduled reminder, if any. */
export async function cancelReminder(notificationId?: string | null): Promise<void> {
  const N = loadNotifications();
  if (!N) {
    warnOnce();
    return;
  }
  if (notificationId) {
    await N.cancelScheduledNotificationAsync(notificationId);
  }
}
