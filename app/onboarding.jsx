import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import Screen from '../components/layout/Screen';
import Row from '../components/layout/Row';
import Button from '../components/ui/Button';
import Text from '../components/ui/Text';
import { useLanguage } from '../hooks/useLanguage';
import useAppStore from '../store/appStore';
import { colors, radius, shadows, spacing, typography } from '../theme';

function getPages(t) {
  return [
    {
      id: 'learn',
      icon: 'book-outline',
      tint: colors.primaryLight,
      iconColor: colors.primary,
      title: t('onboarding.page1.title'),
      description: t('onboarding.page1.description'),
    },
    {
      id: 'quizzes',
      icon: 'checkmark-done-circle-outline',
      tint: colors.successLight,
      iconColor: colors.success,
      title: t('onboarding.page2.title'),
      description: t('onboarding.page2.description'),
    },
    {
      id: 'ai',
      icon: 'sparkles-outline',
      tint: colors.secondaryLight,
      iconColor: colors.secondary,
      title: t('onboarding.page3.title'),
      description: t('onboarding.page3.description'),
    },
  ];
}

function OnboardingPage({ page, index, scrollX, width }) {
  const animatedStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const opacity = interpolate(scrollX.value, inputRange, [0, 1, 0], Extrapolation.CLAMP);
    const scale = interpolate(scrollX.value, inputRange, [0.85, 1, 0.85], Extrapolation.CLAMP);
    const translateY = interpolate(scrollX.value, inputRange, [16, 0, 16], Extrapolation.CLAMP);

    return { opacity, transform: [{ scale }, { translateY }] };
  });

  return (
    <View style={[styles.page, { width }]}>
      <Animated.View style={[styles.pageContent, animatedStyle]}>
        <View style={[styles.illustration, { backgroundColor: page.tint }, shadows.lg]}>
          <Ionicons name={page.icon} size={72} color={page.iconColor} />
        </View>

        <Text style={styles.title}>{page.title}</Text>
        <Text style={styles.description}>{page.description}</Text>
      </Animated.View>
    </View>
  );
}

function Dot({ index, scrollX, width }) {
  const dotStyle = useAnimatedStyle(() => {
    const inputRange = [(index - 1) * width, index * width, (index + 1) * width];
    const dotWidth = interpolate(scrollX.value, inputRange, [8, 24, 8], Extrapolation.CLAMP);
    const opacity = interpolate(scrollX.value, inputRange, [0.3, 1, 0.3], Extrapolation.CLAMP);

    return { width: dotWidth, opacity };
  });

  return <Animated.View style={[styles.dot, dotStyle]} />;
}

export default function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const { t } = useLanguage();
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);
  const pages = getPages(t);
  const scrollRef = useRef(null);
  const scrollX = useSharedValue(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const isLastPage = activeIndex === pages.length - 1;

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
    onMomentumEnd: (event) => {
      const index = Math.round(event.contentOffset.x / width);
      runOnJS(setActiveIndex)(index);
    },
  });

  const goToNext = () => {
    scrollRef.current?.scrollTo({ x: (activeIndex + 1) * width, animated: true });
  };

  const handleNext = () => {
    if (isLastPage) {
      completeOnboarding();
      router.replace('/welcome');
    } else {
      goToNext();
    }
  };

  const handleSkip = () => {
    completeOnboarding();
    router.replace('/welcome');
  };

  return (
    <Screen padded={false}>
      <Row style={styles.header}>
        {!isLastPage && (
          <Pressable onPress={handleSkip} hitSlop={8} style={styles.skipButton}>
            <Text style={styles.skipText}>{t('onboarding.skip')}</Text>
          </Pressable>
        )}
      </Row>

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        bounces={false}
        style={styles.scroll}
      >
        {pages.map((page, index) => (
          <OnboardingPage key={page.id} page={page} index={index} scrollX={scrollX} width={width} />
        ))}
      </Animated.ScrollView>

      <View style={styles.footer}>
        <View style={styles.dotsRow}>
          {pages.map((page, index) => (
            <Dot key={page.id} index={index} scrollX={scrollX} width={width} />
          ))}
        </View>

        <Button title={isLastPage ? t('onboarding.getStarted') : t('onboarding.next')} onPress={handleNext} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  skipButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
  },
  skipText: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.semibold,
    color: colors.subtitle,
  },
  scroll: {
    flex: 1,
  },
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageContent: {
    width: '100%',
    maxWidth: 480,
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    alignSelf: 'center',
  },
  illustration: {
    width: 200,
    height: 200,
    borderRadius: radius.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxl,
  },
  title: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    color: colors.subtitle,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
});
