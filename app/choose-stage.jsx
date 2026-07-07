import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Text from '../components/ui/Text';
import { useLanguage } from '../hooks/useLanguage';
import useAppStore from '../store/appStore';
import { colors, radius, spacing, typography } from '../theme';

const STAGES = [
  { year: 1, icon: 'book-outline', key: 'stage1' },
  { year: 2, icon: 'flask-outline', key: 'stage2' },
  { year: 3, icon: 'body-outline', key: 'stage3' },
  { year: 4, icon: 'pulse-outline', key: 'stage4' },
  { year: 5, icon: 'medkit-outline', key: 'stage5' },
  { year: 6, icon: 'ribbon-outline', key: 'stage6' },
];

function StageCard({ stage, title, subtitle, isSelected, onPress, cardWidth, isRTL }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withTiming(isSelected ? 1.03 : 1, { duration: 200 });
  }, [isSelected]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[{ width: cardWidth }, animatedStyle]}>
      <Card
        onPress={onPress}
        elevated={isSelected}
        style={[styles.card, isSelected && styles.cardSelected]}
      >
        {isSelected && (
          <View style={[styles.checkBadge, isRTL ? styles.checkBadgeLeft : styles.checkBadgeRight]}>
            <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
          </View>
        )}

        <View style={[styles.iconWrapper, isSelected && styles.iconWrapperSelected]}>
          <Ionicons name={stage.icon} size={28} color={isSelected ? colors.white : colors.primary} />
        </View>

        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSubtitle}>{subtitle}</Text>
      </Card>
    </Animated.View>
  );
}

export default function ChooseStageScreen() {
  const { t, isRTL } = useLanguage();
  const { width } = useWindowDimensions();
  const setYear = useAppStore((state) => state.setYear);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);
  const [selectedYear, setSelectedYear] = useState(null);

  const columns = width >= 700 ? 3 : 2;
  const gridMaxWidth = 640;
  const effectiveWidth = Math.min(width, gridMaxWidth) - spacing.lg * 2;
  const gap = spacing.md;
  const cardWidth = (effectiveWidth - gap * (columns - 1)) / columns;

  const handleContinue = () => {
    if (!selectedYear) return;
    setYear(selectedYear);
    completeOnboarding();
    router.replace('/home');
  };

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <Header title={t('auth.stage.title')} showBack />

      <Text style={styles.subtitle}>{t('auth.stage.subtitle')}</Text>

      <View style={[styles.grid, { maxWidth: gridMaxWidth, gap }]}>
        {STAGES.map((stage) => (
          <StageCard
            key={stage.year}
            stage={stage}
            title={t(`auth.stage.${stage.key}.title`)}
            subtitle={t(`auth.stage.${stage.key}.subtitle`)}
            isSelected={selectedYear === stage.year}
            onPress={() => setSelectedYear(stage.year)}
            cardWidth={cardWidth}
            isRTL={isRTL}
          />
        ))}
      </View>

      <Button
        title={t('auth.stage.continue')}
        onPress={handleContinue}
        disabled={!selectedYear}
        style={styles.continueButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
  },
  subtitle: {
    fontSize: typography.size.base,
    color: colors.subtitle,
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'center',
    width: '100%',
  },
  card: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  cardSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  checkBadge: {
    position: 'absolute',
    top: spacing.xs,
  },
  checkBadgeRight: {
    right: spacing.xs,
  },
  checkBadgeLeft: {
    left: spacing.xs,
  },
  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  iconWrapperSelected: {
    backgroundColor: colors.primary,
  },
  cardTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
  },
  cardSubtitle: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    textAlign: 'center',
    marginTop: 2,
  },
  continueButton: {
    marginTop: spacing.xl,
    maxWidth: 480,
    alignSelf: 'center',
    width: '100%',
  },
});
