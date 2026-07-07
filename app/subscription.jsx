import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Button from '../components/ui/Button';
import Text from '../components/ui/Text';
import { useLanguage } from '../hooks/useLanguage';
import useAuthStore from '../store/authStore';
import { colors, spacing, typography } from '../theme';

export default function SubscriptionScreen() {
  const { t } = useLanguage();
  const isSubscribed = useAuthStore((state) => state.isSubscribed);
  const activateSubscription = useAuthStore((state) => state.activateSubscription);
  const [justActivated, setJustActivated] = useState(false);

  const handleActivate = () => {
    activateSubscription();
    setJustActivated(true);
  };

  const showActivated = isSubscribed && justActivated;

  return (
    <Screen>
      <Header title={t('subscriptionPage.title')} showBack />

      <View style={styles.content}>
        <View style={[styles.iconWrapper, showActivated && styles.iconWrapperActive]}>
          <Ionicons
            name={showActivated ? 'checkmark-circle' : 'star-outline'}
            size={40}
            color={showActivated ? colors.success : colors.primary}
          />
        </View>

        {showActivated ? (
          <>
            <Text style={styles.title}>{t('subscriptionPage.activated')}</Text>
            <Text style={styles.subtitle}>{t('subscriptionPage.activatedMessage')}</Text>
          </>
        ) : (
          <Text style={styles.subtitle}>{t('subscriptionPage.comingSoon')}</Text>
        )}

        {!isSubscribed && (
          <Button
            title={t('courseDetails.subscriptionSheet.activate')}
            onPress={handleActivate}
            style={styles.button}
          />
        )}

        {showActivated && (
          <Button title={t('common.back')} variant="outline" onPress={() => router.back()} style={styles.button} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  iconWrapperActive: {
    backgroundColor: colors.successLight,
  },
  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.size.base,
    color: colors.subtitle,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  button: {
    marginTop: spacing.xl,
    maxWidth: 320,
    width: '100%',
  },
});
