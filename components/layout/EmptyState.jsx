import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Button from '../ui/Button';
import Text from '../ui/Text';
import { useLanguage } from '../../hooks/useLanguage';
import { colors, spacing, typography } from '../../theme';

export default function EmptyState({
  icon = 'document-text-outline',
  title,
  subtitle,
  actionLabel,
  onActionPress,
}) {
  const { t } = useLanguage();
  const resolvedTitle = title ?? t('common.emptyStateTitle');

  return (
    <View style={styles.container}>
      <View style={styles.iconWrapper}>
        <Ionicons name={icon} size={32} color={colors.primary} />
      </View>

      <Text style={styles.title}>{resolvedTitle}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}

      {actionLabel && (
        <Button
          title={actionLabel}
          onPress={onActionPress}
          size="sm"
          fullWidth={false}
          style={styles.action}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
  },
  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
    textAlign: 'center',
    marginTop: spacing.xxs,
  },
  action: {
    marginTop: spacing.lg,
  },
});
