import { useEffect, useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Button from '../components/ui/Button';
import OtpInput from '../components/ui/OtpInput';
import Text from '../components/ui/Text';
import { useLanguage } from '../hooks/useLanguage';
import { colors, spacing, typography } from '../theme';

const CODE_LENGTH = 6;
const DEMO_CODE = '123456';
const RESEND_SECONDS = 60;

export default function VerificationScreen() {
  const { t } = useLanguage();
  const { purpose = 'register', contact = '' } = useLocalSearchParams();

  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  const shakeX = useSharedValue(0);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setSecondsLeft(RESEND_SECONDS);
    setCode('');
    setError(false);
  };

  const handleVerify = async () => {
    if (code.length < CODE_LENGTH) {
      setError(true);
      shakeX.value = withSequence(
        withTiming(-8, { duration: 50 }),
        withTiming(8, { duration: 50 }),
        withTiming(-6, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
      return;
    }

    setIsVerifying(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsVerifying(false);

    if (code !== DEMO_CODE) {
      setError(true);
      shakeX.value = withSequence(
        withTiming(-8, { duration: 50 }),
        withTiming(8, { duration: 50 }),
        withTiming(-6, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
      return;
    }

    if (purpose === 'reset') {
      router.replace('/login');
    } else {
      router.replace('/choose-stage');
    }
  };

  const subtitle = contact
    ? t('auth.verification.subtitle', { contact })
    : t('auth.verification.subtitleGeneric');

  return (
    <Screen scroll keyboardAvoiding contentContainerStyle={styles.scrollContent}>
      <Header title={t('auth.verification.title')} showBack />

      <Animated.View style={styles.content}>
        <Text style={styles.subtitle}>{subtitle}</Text>
        <Text style={styles.demoHint}>{t('auth.verification.demoHint')}</Text>

        <Animated.View style={[styles.otpWrapper, shakeStyle]}>
          <OtpInput
            length={CODE_LENGTH}
            value={code}
            onChange={(value) => {
              setCode(value);
              if (error) setError(false);
            }}
            error={error}
          />
        </Animated.View>

        {error && (
          <Text style={styles.errorText}>{t('auth.errors.invalidCode')}</Text>
        )}

        <Button
          title={t('auth.verification.submit')}
          onPress={handleVerify}
          loading={isVerifying}
          style={styles.submitButton}
        />

        <Pressable onPress={handleResend} disabled={secondsLeft > 0} hitSlop={8} style={styles.resendButton}>
          <Text style={[styles.resendText, secondsLeft > 0 && styles.resendTextDisabled]}>
            {secondsLeft > 0
              ? t('auth.verification.resendIn', { seconds: secondsLeft })
              : t('auth.verification.resend')}
          </Text>
        </Pressable>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  subtitle: {
    fontSize: typography.size.base,
    color: colors.subtitle,
    textAlign: 'center',
  },
  demoHint: {
    fontSize: typography.size.xs,
    color: colors.placeholder,
    textAlign: 'center',
    marginTop: spacing.xxs,
    marginBottom: spacing.xxl,
  },
  otpWrapper: {
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: typography.size.sm,
    color: colors.danger,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  submitButton: {
    width: '100%',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  resendButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  resendText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.primary,
  },
  resendTextDisabled: {
    color: colors.subtitle,
    fontWeight: typography.weight.regular,
  },
});
