import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { ReactNode, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { cycleLabel, parseDateOnly, toDateOnly, todayISO } from '@/lib/billing';
import { formatDueDate } from '@/lib/format';
import {
  BILLING_CYCLES,
  CATEGORY_OPTIONS,
  Subscription,
  SubscriptionDraft,
} from '@/types/subscription';

type Props = {
  initial?: Subscription;
  submitLabel: string;
  defaultReminderDays: number;
  currency: string;
  onSubmit: (draft: SubscriptionDraft) => void;
  onDelete?: () => void;
};

const ACCENT = '#208AEF';

export function SubscriptionForm({
  initial,
  submitLabel,
  defaultReminderDays,
  currency,
  onSubmit,
  onDelete,
}: Props) {
  const theme = useTheme();

  const [name, setName] = useState(initial?.name ?? '');
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [billingCycle, setBillingCycle] = useState(initial?.billingCycle ?? 'monthly');
  const [nextDueDate, setNextDueDate] = useState(initial?.nextDueDate ?? todayISO());
  const [category, setCategory] = useState<string | undefined>(initial?.category);
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [reminderDaysBefore, setReminderDaysBefore] = useState(
    initial?.reminderDaysBefore ?? defaultReminderDays,
  );
  const [showPicker, setShowPicker] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputStyle = [
    styles.input,
    { color: theme.text, backgroundColor: theme.backgroundElement },
  ];

  const onChangeDate = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS !== 'ios') setShowPicker(false);
    if (event.type === 'set' && selected) {
      setNextDueDate(toDateOnly(selected));
    }
  };

  const adjustReminder = (delta: number) =>
    setReminderDaysBefore((d) => Math.min(60, Math.max(0, d + delta)));

  const handleSubmit = () => {
    const trimmed = name.trim();
    const parsedAmount = parseFloat(amount.replace(',', '.'));
    if (!trimmed) {
      setError('Please enter a name.');
      return;
    }
    if (!isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter an amount greater than 0.');
      return;
    }
    setError(null);
    onSubmit({
      name: trimmed,
      amount: Math.round(parsedAmount * 100) / 100,
      billingCycle,
      nextDueDate,
      category,
      notes: notes.trim() || undefined,
      reminderDaysBefore,
    });
  };

  const reminderText =
    reminderDaysBefore === 0
      ? 'On the day'
      : `${reminderDaysBefore} day${reminderDaysBefore === 1 ? '' : 's'} before`;

  return (
    <View style={styles.container}>
      <Field label="Name">
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Netflix"
          placeholderTextColor={theme.textSecondary}
          style={inputStyle}
        />
      </Field>

      <Field label={`Amount (${currency})`}>
        <TextInput
          value={amount}
          onChangeText={setAmount}
          placeholder="0.00"
          placeholderTextColor={theme.textSecondary}
          keyboardType="decimal-pad"
          style={inputStyle}
        />
      </Field>

      <Field label="Billing cycle">
        <View style={styles.segment}>
          {BILLING_CYCLES.map((cycle) => {
            const selected = cycle === billingCycle;
            return (
              <Pressable
                key={cycle}
                onPress={() => setBillingCycle(cycle)}
                style={[
                  styles.segmentItem,
                  { backgroundColor: selected ? ACCENT : theme.backgroundElement },
                ]}>
                <ThemedText
                  type="small"
                  style={{ color: selected ? '#ffffff' : theme.text, fontWeight: '600' }}>
                  {cycleLabel(cycle)}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </Field>

      <Field label="Next due date">
        <Pressable onPress={() => setShowPicker(true)} style={inputStyle}>
          <ThemedText type="default">{formatDueDate(nextDueDate)}</ThemedText>
        </Pressable>
        {showPicker && (
          <DateTimePicker
            value={parseDateOnly(nextDueDate)}
            mode="date"
            display="default"
            onChange={onChangeDate}
          />
        )}
      </Field>

      <Field label="Category (optional)">
        <View style={styles.chips}>
          {CATEGORY_OPTIONS.map((c) => {
            const selected = c === category;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(selected ? undefined : c)}
                style={[
                  styles.chip,
                  { backgroundColor: selected ? ACCENT : theme.backgroundElement },
                ]}>
                <ThemedText type="small" style={{ color: selected ? '#ffffff' : theme.text }}>
                  {c}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
      </Field>

      <Field label="Remind me before renewal">
        <View style={styles.stepper}>
          <Pressable
            onPress={() => adjustReminder(-1)}
            style={[styles.stepperBtn, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText style={styles.stepperSign}>−</ThemedText>
          </Pressable>
          <ThemedText type="default" style={styles.stepperValue}>
            {reminderText}
          </ThemedText>
          <Pressable
            onPress={() => adjustReminder(1)}
            style={[styles.stepperBtn, { backgroundColor: theme.backgroundElement }]}>
            <ThemedText style={styles.stepperSign}>+</ThemedText>
          </Pressable>
        </View>
      </Field>

      <Field label="Notes (optional)">
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Anything to remember…"
          placeholderTextColor={theme.textSecondary}
          multiline
          style={[inputStyle, styles.notes]}
        />
      </Field>

      {error ? (
        <ThemedText type="small" style={styles.error}>
          {error}
        </ThemedText>
      ) : null}

      <Button label={submitLabel} onPress={handleSubmit} style={styles.submit} />

      {onDelete ? (
        <Button label="Delete subscription" variant="danger" onPress={onDelete} />
      ) : null}
    </View>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <ThemedText type="smallBold" themeColor="textSecondary" style={styles.fieldLabel}>
        {label}
      </ThemedText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.three },
  field: { gap: Spacing.one },
  fieldLabel: { textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    minHeight: 48,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
    justifyContent: 'center',
  },
  notes: { minHeight: 90, paddingTop: Spacing.two, textAlignVertical: 'top' },
  segment: { flexDirection: 'row', gap: Spacing.one },
  segmentItem: {
    flex: 1,
    paddingVertical: Spacing.two,
    borderRadius: 10,
    alignItems: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: 999,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  stepperBtn: {
    width: 48,
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperSign: { fontSize: 26, fontWeight: '600' },
  stepperValue: { flex: 1, textAlign: 'center' },
  error: { color: '#E5484D' },
  submit: { marginTop: Spacing.two },
});
