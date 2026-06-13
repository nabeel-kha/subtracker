import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

import { Spacing } from '@/constants/theme';

type Variant = 'primary' | 'secondary' | 'danger';

const VARIANTS: Record<Variant, { bg: string; fg: string; border?: string }> = {
  primary: { bg: '#208AEF', fg: '#ffffff' },
  secondary: { bg: 'transparent', fg: '#208AEF', border: '#208AEF' },
  danger: { bg: 'transparent', fg: '#E5484D', border: '#E5484D' },
};

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, variant = 'primary', disabled = false, style }: Props) {
  const v = VARIANTS[variant];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: v.bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        v.border ? { borderWidth: 1, borderColor: v.border } : null,
        style,
      ]}>
      <Text style={[styles.label, { color: v.fg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
});
