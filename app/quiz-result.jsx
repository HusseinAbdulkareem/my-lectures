import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Text from '../components/ui/Text';
import ProgressBar from '../components/ui/ProgressBar';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import { useLanguage } from '../hooks/useLanguage';
import useProgressStore from '../store/progressStore';
import { colors, radius, shadows, spacing, typography } from '../theme';

function formatDuration(seconds = 0) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

function SummaryItem({ icon, label, value, color = colors.primary }) {
  return (
    <Card elevated={false} style={styles.summaryItem}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </Card>
  );
}

export default function QuizResultScreen() {
  const { t } = useLanguage();
  const { quizId, attemptId } = useLocalSearchParams();
  const attempt = useProgressStore((state) => state.getQuizAttemptById(attemptId));
  const reveal = useSharedValue(0);

  useEffect(() => {
    reveal.value = withTiming(1, { duration: 700 });
  }, []);

  const revealStyle = useAnimatedStyle(() => ({
    opacity: reveal.value,
    transform: [{ scale: 0.94 + reveal.value * 0.06 }],
  }));

  if (!attempt) {
    return (
      <Screen>
        <Header title={t('quiz.result.title')} showBack />
      </Screen>
    );
  }

  const statusKey = attempt.passed ? 'passed' : 'failed';
  const statusVariant = attempt.passed ? 'success' : 'danger';

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('quiz.result.title')} showBack />

        <Animated.View style={[revealStyle, styles.sectionGap]}>
          <View style={[styles.heroWrapper, shadows.lg]}>
            <LinearGradient
              colors={attempt.passed ? [colors.success, colors.secondary] : [colors.warning, colors.danger]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.hero}
            >
              <Badge label={t(`quiz.status.${statusKey}`)} variant={statusVariant} />
              <Text style={styles.scoreLabel}>{t('quiz.result.score')}</Text>
              <Text style={styles.scoreValue}>{attempt.percentage}%</Text>
              <Text style={styles.quizTitle}>{attempt.quizTitle}</Text>
              <ProgressBar progress={attempt.score} height={10} color={colors.white} trackColor="rgba(255,255,255,0.28)" />
            </LinearGradient>
          </View>
        </Animated.View>

        <FadeSlideIn delay={80} style={styles.sectionGap}>
          <Card>
            <Text style={styles.sectionTitle}>{t('quiz.result.summary')}</Text>
            <View style={styles.summaryGrid}>
              <SummaryItem icon="checkmark-circle-outline" label={t('quiz.review.correct')} value={attempt.correctCount} color={colors.success} />
              <SummaryItem icon="close-circle-outline" label={t('quiz.review.wrong')} value={attempt.wrongCount} color={colors.danger} />
              <SummaryItem icon="time-outline" label={t('quiz.meta.timeSpent', { time: formatDuration(attempt.timeSpentSeconds) })} value={formatDuration(attempt.timeSpentSeconds)} color={colors.primary} />
              <SummaryItem icon="sparkles-outline" label={t('quiz.meta.xp', { count: attempt.xpEarned })} value={attempt.xpEarned} color={colors.secondary} />
            </View>
          </Card>
        </FadeSlideIn>

        <FadeSlideIn delay={140}>
          <Row style={styles.actionsRow}>
            <Button
              title={t('quiz.result.retry')}
              variant="outline"
              fullWidth={false}
              onPress={() => router.replace({ pathname: '/quiz-taking', params: { quizId } })}
              style={styles.actionButton}
            />
            <Button
              title={t('quiz.result.review')}
              fullWidth={false}
              onPress={() => router.push({ pathname: '/quiz-review', params: { quizId, attemptId } })}
              style={styles.actionButton}
            />
          </Row>
        </FadeSlideIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },
  content: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  heroWrapper: {
    borderRadius: radius.xxl,
    overflow: 'hidden',
  },
  hero: {
    padding: spacing.xl,
    gap: spacing.sm,
  },
  scoreLabel: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: 'rgba(255,255,255,0.85)',
    textAlign: 'center',
  },
  scoreValue: {
    fontSize: typography.size.display,
    lineHeight: typography.lineHeight.display,
    fontWeight: typography.weight.bold,
    color: colors.white,
    textAlign: 'center',
  },
  quizTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.semibold,
    color: colors.white,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  summaryItem: {
    width: '47%',
    minHeight: 100,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxs,
  },
  summaryValue: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
  },
  summaryLabel: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    textAlign: 'center',
  },
  actionsRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    minHeight: 48,
  },
});
