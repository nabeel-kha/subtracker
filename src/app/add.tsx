import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { SubscriptionForm } from '@/components/SubscriptionForm';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { newId } from '@/lib/id';
import { syncReminder } from '@/lib/reminders';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addSubscription } from '@/store/subscriptionsSlice';
import { Subscription, SubscriptionDraft } from '@/types/subscription';

export default function AddScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const settings = useAppSelector((s) => s.settings);

  const handleSubmit = async (draft: SubscriptionDraft) => {
    const now = new Date().toISOString();
    const sub: Subscription = {
      id: newId(),
      ...draft,
      notificationId: null,
      createdAt: now,
      updatedAt: now,
    };
    dispatch(addSubscription(sub));
    await syncReminder(sub, dispatch);
    router.back();
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <SubscriptionForm
            submitLabel="Add subscription"
            defaultReminderDays={settings.defaultReminderDays}
            currency={settings.currency}
            onSubmit={handleSubmit}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.three, paddingBottom: Spacing.six },
});
