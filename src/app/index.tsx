import { Stack, useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { formatMoney } from '@/lib/format';
import { useAppSelector } from '@/store/hooks';
import { selectMonthlyTotal, selectUpcoming } from '@/store/subscriptionsSlice';

export default function HomeScreen() {
  const router = useRouter();
  const upcoming = useAppSelector(selectUpcoming);
  const monthlyTotal = useAppSelector(selectMonthlyTotal);
  const currency = useAppSelector((s) => s.settings.currency);

  return (
    <ThemedView style={styles.container}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add subscription"
              hitSlop={12}
              onPress={() => router.push('/add')}>
              <Text style={styles.headerAdd}>＋</Text>
            </Pressable>
          ),
        }}
      />

      <FlatList
        data={upcoming}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedView type="backgroundElement" style={styles.totalCard}>
              <ThemedText type="small" themeColor="textSecondary">
                Estimated monthly spend
              </ThemedText>
              <ThemedText type="title" style={styles.totalAmount}>
                {formatMoney(monthlyTotal, currency)}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {upcoming.length} active{' '}
                {upcoming.length === 1 ? 'subscription' : 'subscriptions'}
              </ThemedText>
            </ThemedView>

            <View style={styles.sectionRow}>
              <ThemedText type="smallBold" themeColor="textSecondary" style={styles.sectionLabel}>
                UPCOMING RENEWALS
              </ThemedText>
              <Pressable onPress={() => router.push('/settings')} hitSlop={8}>
                <ThemedText type="smallBold" style={styles.link}>
                  Settings
                </ThemedText>
              </Pressable>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <SubscriptionCard
            subscription={item}
            currency={currency}
            onPress={() => router.push({ pathname: '/[id]', params: { id: item.id } })}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="No subscriptions yet"
            message="Tap the + button to add your first subscription or bill and start tracking renewals."
          />
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: Spacing.three, paddingBottom: Spacing.six },
  header: { gap: Spacing.three, marginBottom: Spacing.three },
  totalCard: {
    borderRadius: 16,
    padding: Spacing.four,
    gap: Spacing.one,
    alignItems: 'flex-start',
  },
  totalAmount: { fontSize: 40, lineHeight: 46 },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: { letterSpacing: 0.5 },
  link: { color: '#208AEF' },
  separator: { height: Spacing.two },
  headerAdd: { fontSize: 26, color: '#208AEF', fontWeight: '600', paddingHorizontal: 4 },
});
