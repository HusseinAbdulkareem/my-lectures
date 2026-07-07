import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Screen from '../components/layout/Screen';
import Button from '../components/ui/Button';
import Text from '../components/ui/Text';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import { useLanguage } from '../hooks/useLanguage';
import { colors, radius, shadows, spacing, typography } from '../theme';

export default function WelcomeScreen() {
  const { t } = useLanguage();

  const contentOpacity = useSharedValue(0);
  const contentScale = useSharedValue(0.92);
  const actionsOpacity = useSharedValue(0);
  const actionsTranslateY = useSharedValue(12);

  useEffect(() => {
    contentOpacity.value = withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) });
    contentScale.value = withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) });
    actionsOpacity.value = withDelay(200, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
    actionsTranslateY.value = withDelay(200, withTiming(0, { duration: 500, easing: Easing.out(Easing.cubic) }));
  }, []);

  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ scale: contentScale.value }],
  }));

  const actionsStyle = useAnimatedStyle(() => ({
    opacity: actionsOpacity.value,
    transform: [{ translateY: actionsTranslateY.value }],
  }));

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.switcherWrapper}>
        <LanguageSwitcher />
      </View>

      <Animated.View style={[styles.content, contentStyle]}>
        <LinearGradient
          colors={[colors.primary, colors.secondary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.logo}
        >
          <Ionicons name="medkit" size={36} color={colors.white} />
        </LinearGradient>

        <View style={[styles.illustration, shadows.lg]}>
          <Ionicons name="school-outline" size={88} color={colors.primary} />
        </View>

        <Text style={styles.title}>{t('welcome.title')}</Text>
        <Text style={styles.description}>{t('welcome.description')}</Text>
      </Animated.View>

      <Animated.View style={[styles.actions, actionsStyle]}>
        <Button title={t('welcome.login')} onPress={() => router.push('/login')} />
        <Button
          title={t('welcome.createAccount')}
          variant="outline"
          onPress={() => router.push('/register')}
          style={styles.secondaryButton}
        />
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingBottom: spacing.xl,
  },
  switcherWrapper: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: spacing.xl,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  illustration: {
    width: 220,
    height: 220,
    borderRadius: radius.xxl,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  title: {
    fontSize: typography.size.xxl,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
  },
  description: {
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    color: colors.subtitle,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  actions: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  secondaryButton: {
    marginTop: spacing.sm,
  },
});
