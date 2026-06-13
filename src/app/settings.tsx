import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { COMMON_CURRENCIES } from '@/lib/format';
import { notificationsDisabled } from '@/lib/notifications';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setCurrency, setDefaultReminderDays } from '@/store/settingsSlice';

const ACCENT = '#208AEF';

export default function SettingsScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { defaultReminderDays, currency } = useAppSelector((s) => s.settings);

  const adjust = (delta: number) =>
    dispatch(setDefaultReminderDays(Math.min(60, Math.max(0, defaultReminderDays + delta))));

  const reminderText =
    defaultReminderDays === 0
      ? 'On the day'
      : `${defaultReminderDays} day${defaultReminderDays === 1 ? '' : 's'} before`;

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {notificationsDisabled && (
          <View style={[styles.notice, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText type="smallBold">Reminders are off in Expo Go</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Renewal reminders can't run in Expo Go. Install a development build
              (npx expo run:android) to enable and test notifications.
            </ThemedText>
          </View>
        )}

        <View style={styles.section}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.label}>
            DEFAULT REMINDER
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Pre-filled when you add a new subscription.
          </ThemedText>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => adjust(-1)}
              style={[styles.stepperBtn, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText style={styles.sign}>−</ThemedText>
            </Pressable>
            <ThemedText type="default" style={styles.value}>
              {reminderText}
            </ThemedText>
            <Pressable
              onPress={() => adjust(1)}
              style={[styles.stepperBtn, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText style={styles.sign}>+</ThemedText>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="smallBold" themeColor="textSecondary" style={styles.label}>
            CURRENCY
          </ThemedText>
          <View style={styles.chips}>
            {COMMON_CURRENCIES.map((code) => {
              const selected = code === currency;
              return (
                <Pressable
                  key={code}
                  onPress={() => dispatch(setCurrency(code))}
                  style={[
                    styles.chip,
                    { backgroundColor: selected ? ACCENT : theme.backgroundElement },
                  ]}>
                  <ThemedText
                    type="small"
                    style={{ color: selected ? '#ffffff' : theme.text, fontWeight: '600' }}>
                    {code}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.three, gap: Spacing.five },
  notice: { gap: Spacing.one, padding: Spacing.three, borderRadius: 12 },
  section: { gap: Spacing.two },
  label: { textTransform: 'uppercase', letterSpacing: 0.5 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  stepperBtn: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sign: { fontSize: 26, fontWeight: '600' },
  value: { flex: 1, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: 999,
  },
});
