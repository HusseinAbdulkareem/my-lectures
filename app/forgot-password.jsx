import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Text from '../components/ui/Text';
import { useLanguage } from '../hooks/useLanguage';
import { isValidIdentifier } from '../utils/validators';
import { colors, spacing, typography } from '../theme';

export default function ForgotPasswordScreen() {
  const { t } = useLanguage();
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formOpacity = useSharedValue(0);
  const formTranslateY = useSharedValue(16);

  useEffect(() => {
    formOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
    formTranslateY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) });
  }, []);

  const formStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateY: formTranslateY.value }],
  }));

  const handleContinue = async () => {
    if (!identifier.trim()) {
      setError(t('auth.errors.required'));
      return;
    }
    if (!isValidIdentifier(identifier)) {
      setError(t('auth.errors.invalidIdentifier'));
      return;
    }

    setError(null);
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsSubmitting(false);

    router.push({ pathname: '/verification', params: { purpose: 'reset', contact: identifier.trim() } });
  };

  return (
    <Screen scroll keyboardAvoiding contentContainerStyle={styles.scrollContent}>
      <Header title={t('auth.forgotPassword.title')} showBack />

      <Animated.View style={[styles.form, formStyle]}>
        <Text style={styles.subtitle}>{t('auth.forgotPassword.subtitle')}</Text>

        <Input
          label={t('auth.forgotPassword.identifierLabel')}
          placeholder={t('auth.forgotPassword.identifierPlaceholder')}
          icon="mail-outline"
          value={identifier}
          onChangeText={setIdentifier}
          error={error}
          autoCapitalize="none"
          keyboardType="email-address"
          returnKeyType="done"
          onSubmitEditing={handleContinue}
          containerStyle={styles.field}
        />

        <Button title={t('auth.forgotPassword.submit')} onPress={handleContinue} loading={isSubmitting} />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },
  form: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    marginTop: spacing.md,
  },
  subtitle: {
    fontSize: typography.size.base,
    color: colors.subtitle,
    marginBottom: spacing.xl,
  },
  field: {
    marginBottom: spacing.xl,
  },
});
