import { useEffect } from 'react';
import { Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import Text from '../components/ui/Text';
import { useLanguage } from '../hooks/useLanguage';
import useAppStore from '../store/appStore';
import useAuthStore from '../store/authStore';
import { colors, spacing, typography } from '../theme';

const SPLASH_DURATION = 2000;

export default function SplashScreen() {
  const { t } = useLanguage();
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.85);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(10);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
    logoScale.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
    textOpacity.value = withDelay(250, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }));
    textTranslateY.value = withDelay(250, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const minDelay = new Promise((resolve) => setTimeout(resolve, SPLASH_DURATION));

    Promise.all([useAppStore.getState().hydrate(), useAuthStore.getState().bootstrap(), minDelay]).then(() => {
      if (cancelled) return;

      const { isOnboarded, lastRoute } = useAppStore.getState();
      if (!isOnboarded) {
        router.replace('/onboarding');
        return;
      }

      const { isAuthenticated } = useAuthStore.getState();
      if (isAuthenticated && lastRoute) {
        router.replace(lastRoute);
        return;
      }
      router.replace(isAuthenticated ? '/home' : '/welcome');
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  return (
    <LinearGradient colors={[colors.white, colors.secondaryLight]} style={styles.container}>
      <Animated.View style={logoStyle}>
        <Image source={require('../assets/logo.png')} style={styles.logo} resizeMode="cover" />
      </Animated.View>

      <Animated.View style={textStyle}>
        <Text style={styles.appName}>{t('common.appName')}</Text>
        <Text style={styles.subtitle}>{t('splash.subtitle')}</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
  },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: typography.size.xxl,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.size.base,
    color: colors.subtitle,
    marginTop: spacing.xxs,
    textAlign: 'center',
  },
});
