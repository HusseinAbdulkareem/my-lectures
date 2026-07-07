import { StyleSheet, View } from 'react-native';
import Text from './Text';
import { colors, radius, spacing, typography } from '../../theme';

const VARIANTS = {
  primary: { bg: colors.primaryLight, text: colors.primary },
  secondary: { bg: colors.secondaryLight, text: colors.secondary },
  success: { bg: colors.successLight, text: '#15803D' },
  warning: { bg: colors.warningLight, text: '#B45309' },
  danger: { bg: colors.dangerLight, text: '#B91C1C' },
  neutral: { bg: colors.background, text: colors.subtitle },
};

export default function Badge({ label, variant = 'primary', style }) {
  const palette = VARIANTS[variant] ?? VARIANTS.primary;

  return (
    <View style={[styles.base, { backgroundColor: palette.bg }, style]}>
      <Text style={[styles.text, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingVertical: spacing.xxs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  text: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
  },
});
