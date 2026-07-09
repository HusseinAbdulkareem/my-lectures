import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Text from '../ui/Text';
import Row from './Row';
import { useLanguage } from '../../hooks/useLanguage';
import { colors, spacing, typography } from '../../theme';

export default function Header({
  title,
  subtitle,
  showBack = false,
  onBackPress,
  right = null,
}) {
  const { mirrorIcon } = useLanguage();

  return (
    <Row style={styles.container}>
      <Row style={styles.left}>
        {showBack && (
          <Pressable
            onPress={onBackPress ?? (() => router.back())}
            hitSlop={12}
            style={styles.backButton}
          >
            <Ionicons name={mirrorIcon('chevron-back', 'chevron-forward')} size={22} color={colors.text} />
          </Pressable>
        )}

        <View style={styles.titleGroup}>
          {title && (
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          )}
          {subtitle && (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
      </Row>

      {right && <Row style={styles.right}>{right}</Row>}
    </Row>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  left: {
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexShrink: 0,
  },
  titleGroup: {
    flexShrink: 1,
    minWidth: 0,
  },
  title: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
    marginTop: 2,
  },
  right: {
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 0,
  },
});
