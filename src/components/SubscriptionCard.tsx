import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { cycleSuffix, daysUntil, dueLabel } from '@/lib/billing';
import { formatDueDate, formatMoney } from '@/lib/format';
import { Subscription } from '@/types/subscription';

type Props = {
  subscription: Subscription;
  currency: string;
  onPress: () => void;
};

export function SubscriptionCard({ subscription, currency, onPress }: Props) {
  const theme = useTheme();
  const soon = daysUntil(subscription.nextDueDate) <= 3;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement, opacity: pressed ? 0.9 : 1 },
      ]}>
      <View style={styles.row}>
        <View style={styles.left}>
          <ThemedText type="default" numberOfLines={1} style={styles.name}>
            {subscription.name}
          </ThemedText>
          {subscription.category ? (
            <ThemedText type="small" themeColor="textSecondary">
              {subscription.category}
            </ThemedText>
          ) : null}
        </View>
        <ThemedText type="default" style={styles.amount}>
          {formatMoney(subscription.amount, currency)}
          <ThemedText type="small" themeColor="textSecondary">
            {cycleSuffix(subscription.billingCycle)}
          </ThemedText>
        </ThemedText>
      </View>

      <View style={styles.row}>
        <ThemedText type="small" themeColor="textSecondary">
          {formatDueDate(subscription.nextDueDate)}
        </ThemedText>
        <ThemedText type="smallBold" style={{ color: soon ? '#E5484D' : theme.textSecondary }}>
          {dueLabel(subscription.nextDueDate)}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  left: { flex: 1, gap: 2 },
  name: { fontWeight: '600' },
  amount: { fontWeight: '600' },
});
