import { StyleSheet, View } from 'react-native';
import Text from './Text';
import Row from '../layout/Row';
import { colors, spacing, typography } from '../../theme';

export default function Divider({ label, style }) {
  if (!label) {
    return <View style={[styles.line, style]} />;
  }

  return (
    <Row style={[styles.row, style]}>
      <View style={styles.line} />
      <Text style={styles.label}>{label}</Text>
      <View style={styles.line} />
    </Row>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  line: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  label: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
    textAlign: 'center',
  },
});
