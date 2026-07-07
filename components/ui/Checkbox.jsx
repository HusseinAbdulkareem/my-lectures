import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './Text';
import Row from '../layout/Row';
import { colors, radius, spacing, typography } from '../../theme';

export default function Checkbox({ label, checked = false, onChange, style }) {
  return (
    <Pressable
      onPress={() => onChange?.(!checked)}
      hitSlop={4}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
    >
      <Row style={[styles.container, style]}>
        <View style={[styles.box, checked && styles.boxChecked]}>
          {checked && <Ionicons name="checkmark" size={14} color={colors.white} />}
        </View>

        {label && <Text style={styles.label}>{label}</Text>}
      </Row>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    minHeight: 44,
    gap: spacing.xs,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  label: {
    flexShrink: 1,
    fontSize: typography.size.sm,
    color: colors.text,
  },
});
