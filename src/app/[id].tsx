import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { SubscriptionForm } from '@/components/SubscriptionForm';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { cancelReminder } from '@/lib/notifications';
import { syncReminder } from '@/lib/reminders';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { deleteSubscription, updateSubscription } from '@/store/subscriptionsSlice';
import { Subscription, SubscriptionDraft } from '@/types/subscription';

export default function EditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const settings = useAppSelector((s) => s.settings);
  const sub = useAppSelector((s) => s.subscriptions.items.find((x) => x.id === id));

  if (!sub) {
    return (
      <ThemedView style={styles.container}>
        <EmptyState title="Not found" message="This subscription no longer exists." />
      </ThemedView>
    );
  }

  const handleSubmit = async (draft: SubscriptionDraft) => {
    const updated: Subscription = { ...sub, ...draft, updatedAt: new Date().toISOString() };
    dispatch(updateSubscription(updated));
    await syncReminder(updated, dispatch);
    router.back();
  };

  const handleDelete = () => {
    Alert.alert('Delete subscription', `Remove "${sub.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await cancelReminder(sub.notificationId);
          dispatch(deleteSubscription(sub.id));
          router.back();
        },
      },
    ]);
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <SubscriptionForm
            initial={sub}
            submitLabel="Save changes"
            defaultReminderDays={settings.defaultReminderDays}
            currency={settings.currency}
            onSubmit={handleSubmit}
            onDelete={handleDelete}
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
