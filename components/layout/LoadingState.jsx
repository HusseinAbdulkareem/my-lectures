import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Text from '../ui/Text';
import { useLanguage } from '../../hooks/useLanguage';
import { colors, spacing, typography } from '../../theme';

export default function LoadingState({ message }) {
  const { t } = useLanguage();
  const resolvedMessage = message ?? t('common.loading');

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      {resolvedMessage && <Text style={styles.message}>{resolvedMessage}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
  },
  message: {
    marginTop: spacing.sm,
    fontSize: typography.size.sm,
    color: colors.subtitle,
  },
});
