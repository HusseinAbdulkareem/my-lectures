import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Row from '../components/layout/Row';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Text from '../components/ui/Text';
import Checkbox from '../components/ui/Checkbox';
import Divider from '../components/ui/Divider';
import { useLanguage } from '../hooks/useLanguage';
import useAuthStore from '../store/authStore';
import { isValidIdentifier, isValidPassword } from '../utils/validators';
import { colors, spacing, typography } from '../theme';

export default function LoginScreen() {
  const { t } = useLanguage();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});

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

  const validate = () => {
    const nextErrors = {};

    if (!identifier.trim()) {
      nextErrors.identifier = t('auth.errors.required');
    } else if (!isValidIdentifier(identifier)) {
      nextErrors.identifier = t('auth.errors.invalidIdentifier');
    }

    if (!password) {
      nextErrors.password = t('auth.errors.required');
    } else if (!isValidPassword(password)) {
      nextErrors.password = t('auth.errors.passwordTooShort');
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    const result = await login(identifier, password);
    if (__DEV__) console.log('[TRACE login] 11. login() returned to screen:', JSON.stringify(result));
    if (result.success) {
      if (__DEV__) console.log('[TRACE login] 12. calling router.replace("/home")');
      router.replace('/home');
    } else {
      if (__DEV__) console.log('[TRACE login] 12. NOT navigating — result.success was false');
      setErrors((prev) => ({ ...prev, form: result.error }));
    }
  };

  const handleGuest = () => {
    router.replace('/home');
  };

  return (
    <Screen scroll keyboardAvoiding contentContainerStyle={styles.scrollContent}>
      <Header title={t('auth.login.title')} showBack />

      <Animated.View style={[styles.form, formStyle]}>
        <Text style={styles.subtitle}>{t('auth.login.subtitle')}</Text>

        <Input
          label={t('auth.login.identifierLabel')}
          placeholder={t('auth.login.identifierPlaceholder')}
          icon="mail-outline"
          value={identifier}
          onChangeText={setIdentifier}
          error={errors.identifier}
          autoCapitalize="none"
          keyboardType="email-address"
          returnKeyType="next"
          containerStyle={styles.field}
        />

        <Input
          label={t('auth.login.passwordLabel')}
          placeholder={t('auth.login.passwordPlaceholder')}
          icon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
          returnKeyType="done"
          onSubmitEditing={handleLogin}
          containerStyle={styles.field}
        />

        <Row style={styles.row}>
          <Checkbox label={t('auth.login.rememberMe')} checked={rememberMe} onChange={setRememberMe} />
        </Row>

        {errors.form && <Text style={styles.formError}>{errors.form}</Text>}

        <Button
          title={t('auth.login.submit')}
          onPress={handleLogin}
          loading={isLoading}
          style={styles.submitButton}
        />

        <Divider label={t('auth.login.or')} style={styles.divider} />

        <Button title={t('auth.login.continueAsGuest')} variant="ghost" onPress={handleGuest} />

        <Row style={styles.footer}>
          <Text style={styles.footerText}>{t('auth.login.noAccount')}</Text>
          <Pressable onPress={() => router.push('/register')} hitSlop={8}>
            <Text style={styles.footerLink}>{t('auth.login.createAccount')}</Text>
          </Pressable>
        </Row>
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
    marginBottom: spacing.md,
  },
  row: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  link: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.primary,
  },
  formError: {
    fontSize: typography.size.sm,
    color: colors.danger,
    marginBottom: spacing.md,
  },
  submitButton: {
    marginBottom: spacing.lg,
  },
  divider: {
    marginBottom: spacing.lg,
  },
  footer: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xxs,
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
  },
  footerLink: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.primary,
  },
});
