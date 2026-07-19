import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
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
import BottomSheet from '../components/ui/BottomSheet';
import { useLanguage } from '../hooks/useLanguage';
import useAuthStore from '../store/authStore';
import stageService from '../services/stageService';
import { getBackendErrorMessage } from '../services/api';
import { isValidEmail, isValidPassword } from '../utils/validators';
import { colors, radius, spacing, typography } from '../theme';

// Same precedence as store/authStore.js's resolveErrorMessage: a real
// backend message always wins; the generic strings are only for when there
// truly is no response to read from (or a response with no usable message).
function resolveStagesError(error, t) {
  const backendMessage = getBackendErrorMessage(error);
  if (backendMessage) return backendMessage;
  return error?.response ? t('auth.errors.generic') : t('auth.errors.network');
}

function getStageId(stage) {
  return stage?.id ?? stage?._id;
}

function getStageName(stage, language) {
  const { name } = stage ?? {};
  if (name && typeof name === 'object') {
    return name[language] ?? name.en ?? name.ar ?? '';
  }
  return name ?? stage?.title ?? stage?.label ?? '';
}

export default function RegisterScreen() {
  const { t, mirrorIcon, language } = useLanguage();
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState({});

  const [stages, setStages] = useState([]);
  const [stagesError, setStagesError] = useState(null);
  const [isLoadingStages, setIsLoadingStages] = useState(true);
  const [stageId, setStageId] = useState(null);
  const [isStagePickerOpen, setIsStagePickerOpen] = useState(false);

  const formOpacity = useSharedValue(0);
  const formTranslateY = useSharedValue(16);

  useEffect(() => {
    formOpacity.value = withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) });
    formTranslateY.value = withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) });
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function loadStages() {
      setIsLoadingStages(true);
      try {
        const result = await stageService.getStages();
        if (isMounted) setStages(Array.isArray(result) ? result : []);
      } catch (error) {
        if (__DEV__) {
          const requestReachedBackend = !!error?.response;
          const requestWasSent = !!error?.request;
          console.log('[TRACE stages] request URL:', `${error?.config?.baseURL ?? ''}${error?.config?.url ?? ''}`);
          console.log('[TRACE stages] request method:', error?.config?.method?.toUpperCase());
          console.log('[TRACE stages] HTTP status:', error?.response?.status);
          console.log('[TRACE stages] response body:', JSON.stringify(error?.response?.data));
          console.log('[TRACE stages] backend message:', getBackendErrorMessage(error));
          console.log('[TRACE stages] axios error.code:', error?.code);
          console.log('[TRACE stages] axios error.message:', error?.message);
          console.log(
            '[TRACE stages] reached backend (has response)?',
            requestReachedBackend,
            '| request sent (has request)?',
            requestWasSent
          );
          console.log('[TRACE stages] full error object:', error);
        }
        if (isMounted) setStagesError(resolveStagesError(error, t));
      } finally {
        if (isMounted) setIsLoadingStages(false);
      }
    }

    loadStages();

    return () => {
      isMounted = false;
    };
  }, [t]);

  const formStyle = useAnimatedStyle(() => ({
    opacity: formOpacity.value,
    transform: [{ translateY: formTranslateY.value }],
  }));

  const selectedStage = stages.find((stage) => getStageId(stage) === stageId) ?? null;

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

    if (!password) {
      nextErrors.password = t('auth.errors.required');
    } else if (!isValidPassword(password)) {
      nextErrors.password = t('auth.errors.passwordTooShort');
    }

    if (confirmPassword !== password) {
      nextErrors.confirmPassword = t('auth.errors.passwordMismatch');
    }

    if (!stageId) {
      nextErrors.stageId = t('auth.errors.required');
    }

    if (!acceptTerms) {
      nextErrors.acceptTerms = t('auth.errors.acceptTermsRequired');
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    const result = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      stageId,
    });
    if (result.success) {
      router.replace('/home');
    } else {
      setErrors((prev) => ({ ...prev, form: result.error }));
    }
  };

  return (
    <>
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

          <View style={styles.field}>
            <Text style={styles.label}>{t('auth.register.stageLabel')}</Text>
            <Pressable
              onPress={() => setIsStagePickerOpen(true)}
              style={[styles.stageSelect, errors.stageId && styles.stageSelectError]}
              accessibilityRole="button"
              accessibilityLabel={t('auth.register.stageLabel')}
            >
              <Ionicons name="school-outline" size={18} color={colors.subtitle} style={styles.stageSelectIcon} />
              <Text
                style={[styles.stageSelectText, !selectedStage && styles.stageSelectPlaceholder]}
                numberOfLines={1}
              >
                {selectedStage ? getStageName(selectedStage, language) : t('auth.register.stagePlaceholder')}
              </Text>
              <Ionicons name={mirrorIcon('chevron-forward', 'chevron-back')} size={16} color={colors.subtitle} />
            </Pressable>
            {errors.stageId && <Text style={styles.errorText}>{errors.stageId}</Text>}
          </View>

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

          {errors.form && <Text style={styles.formError}>{errors.form}</Text>}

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

      <BottomSheet visible={isStagePickerOpen} onClose={() => setIsStagePickerOpen(false)}>
        <Text style={styles.sheetTitle}>{t('auth.register.stageLabel')}</Text>
        {isLoadingStages ? (
          <Text style={styles.sheetMessage}>{t('common.loading')}</Text>
        ) : stagesError ? (
          <Text style={styles.sheetMessage}>{stagesError}</Text>
        ) : stages.length === 0 ? (
          <Text style={styles.sheetMessage}>{t('auth.register.noStages')}</Text>
        ) : (
          stages.map((stage) => {
            const id = getStageId(stage);
            return (
              <Pressable
                key={id}
                onPress={() => {
                  setStageId(id);
                  setErrors((prev) => ({ ...prev, stageId: undefined }));
                  setIsStagePickerOpen(false);
                }}
                style={styles.stageOption}
                accessibilityRole="button"
              >
                <Text style={styles.stageOptionText}>{getStageName(stage, language)}</Text>
                {stageId === id && <Ionicons name="checkmark" size={18} color={colors.primary} />}
              </Pressable>
            );
          })
        )}
      </BottomSheet>
    </>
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
  label: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
    color: colors.text,
    marginBottom: spacing.xxs,
  },
  stageSelect: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  stageSelectError: {
    borderColor: colors.danger,
  },
  stageSelectIcon: {
    marginRight: 2,
  },
  stageSelectText: {
    flex: 1,
    fontSize: typography.size.base,
    color: colors.text,
  },
  stageSelectPlaceholder: {
    color: colors.placeholder,
  },
  sheetTitle: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  sheetMessage: {
    fontSize: typography.size.base,
    color: colors.subtitle,
    paddingVertical: spacing.md,
  },
  stageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  stageOptionText: {
    fontSize: typography.size.base,
    color: colors.text,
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
  formError: {
    fontSize: typography.size.sm,
    color: colors.danger,
    marginBottom: spacing.md,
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
