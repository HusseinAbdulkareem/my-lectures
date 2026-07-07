import { Pressable, StyleSheet } from 'react-native';
import Text from '../ui/Text';
import Row from './Row';
import { colors, spacing, typography } from '../../theme';

export default function SectionHeader({ title, actionLabel, onActionPress }) {
  return (
    <Row style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {actionLabel && (
        <Pressable onPress={onActionPress} hitSlop={8}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      )}
    </Row>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  action: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.primary,
  },
});
