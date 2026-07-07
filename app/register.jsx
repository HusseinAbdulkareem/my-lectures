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
import { useLanguage } from '../hooks/useLanguage';
import useAuthStore from '../store/authStore';
import { isValidEmail, isValidPassword, isValidPhone } from '../utils/validators';
import { colors, spacing, typography } from '../theme';

export default function RegisterScreen() {
  const { t } = useLanguage();
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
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

    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = t('auth.errors.required');
    }

    if (!email.trim()) {
      nextErrors.email = t('auth.errors.required');
    } else if (!isValidEmail(email)) {
      nextErrors.email = t('auth.errors.invalidEmail');
    }

    if (!phone.trim()) {
      nextErrors.phone = t('auth.errors.required');
    } else if (!isValidPhone(phone)) {
      nextErrors.phone = t('auth.errors.invalidPhone');
    }

    if (!password) {
      nextErrors.password = t('auth.errors.required');
    } else if (!isValidPassword(password)) {
      nextErrors.password = t('auth.errors.passwordTooShort');
    }

    if (confirmPassword !== password) {
      nextErrors.confirmPassword = t('auth.errors.passwordMismatch');
    }

    if (!acceptTerms) {
      nextErrors.acceptTerms = t('auth.errors.acceptTermsRequired');
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    await register({ name: name.trim(), email: email.trim(), phone: phone.trim() });
    router.push({ pathname: '/verification', params: { purpose: 'register', contact: email.trim() } });
  };

  return (
    <Screen scroll keyboardAvoiding contentContainerStyle={styles.scrollContent}>
      <Header title={t('auth.register.title')} showBack />

      <Animated.View style={[styles.form, formStyle]}>
        <Text style={styles.subtitle}>{t('auth.register.subtitle')}</Text>

        <Input
          label={t('auth.register.nameLabel')}
          placeholder={t('auth.register.namePlaceholder')}
          icon="person-outline"
          value={name}
          onChangeText={setName}
          error={errors.name}
          returnKeyType="next"
          containerStyle={styles.field}
        />

        <Input
          label={t('auth.register.emailLabel')}
          placeholder={t('auth.register.emailPlaceholder')}
          icon="mail-outline"
          value={email}
          onChangeText={setEmail}
          error={errors.email}
          autoCapitalize="none"
          keyboardType="email-address"
          returnKeyType="next"
          containerStyle={styles.field}
        />

        <Input
          label={t('auth.register.phoneLabel')}
          placeholder={t('auth.register.phonePlaceholder')}
          icon="call-outline"
          value={phone}
          onChangeText={setPhone}
          error={errors.phone}
          keyboardType="phone-pad"
          returnKeyType="next"
          containerStyle={styles.field}
        />

        <Input
          label={t('auth.register.passwordLabel')}
          placeholder={t('auth.register.passwordPlaceholder')}
          icon="lock-closed-outline"
          value={password}
          onChangeText={setPassword}
          error={errors.password}
          secureTextEntry
          returnKeyType="next"
          containerStyle={styles.field}
        />

        <Input
          label={t('auth.register.confirmPasswordLabel')}
          placeholder={t('auth.register.confirmPasswordPlaceholder')}
          icon="lock-closed-outline"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          error={errors.confirmPassword}
          secureTextEntry
          returnKeyType="done"
          onSubmitEditing={handleRegister}
          containerStyle={styles.field}
        />

        <Checkbox
          label={t('auth.register.acceptTerms')}
          checked={acceptTerms}
          onChange={setAcceptTerms}
          style={styles.checkbox}
        />
        <View style={styles.errorSlot}>
          {errors.acceptTerms && <Text style={styles.errorText}>{errors.acceptTerms}</Text>}
        </View>

        <Button
          title={t('auth.register.submit')}
          onPress={handleRegister}
          loading={isLoading}
          style={styles.submitButton}
        />

        <Row style={styles.footer}>
          <Text style={styles.footerText}>{t('auth.register.haveAccount')}</Text>
          <Pressable onPress={() => router.replace('/login')} hitSlop={8}>
            <Text style={styles.footerLink}>{t('auth.register.login')}</Text>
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
    paddingBottom: spacing.xl,
  },
  subtitle: {
    fontSize: typography.size.base,
    color: colors.subtitle,
    marginBottom: spacing.xl,
  },
  field: {
    marginBottom: spacing.md,
  },
  checkbox: {
    marginTop: spacing.xs,
  },
  errorSlot: {
    marginTop: spacing.xxs,
    marginBottom: spacing.lg,
  },
  errorText: {
    fontSize: typography.size.xs,
    color: colors.danger,
  },
  submitButton: {
    marginBottom: spacing.lg,
  },
  footer: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xxs,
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
