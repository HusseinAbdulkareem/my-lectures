import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import SectionHeader from '../components/layout/SectionHeader';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Text from '../components/ui/Text';
import ProgressBar from '../components/ui/ProgressBar';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import { useLanguage } from '../hooks/useLanguage';
import useProgressStore from '../store/progressStore';
import quizService from '../services/quizService';
import { colors, radius, shadows, spacing, typography } from '../theme';

function StatItem({ icon, label, value }) {
  return (
    <Card elevated={false} style={styles.statItem}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </Card>
  );
}

export default function QuizDetailsScreen() {
  const { t } = useLanguage();
  const { quizId } = useLocalSearchParams();
  const quizScores = useProgressStore((state) => state.quizScores);
  const quizAttempts = useProgressStore((state) => state.quizAttempts);

  const [isLoading, setIsLoading] = useState(true);
  const [quiz, setQuiz] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadQuiz() {
      setIsLoading(true);
      const result = await quizService.getQuizById(quizId);
      if (!isMounted) return;
      setQuiz(result);
      setIsLoading(false);
    }

    loadQuiz();

    return () => {
      isMounted = false;
    };
  }, [quizId]);

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={180} style={styles.sectionGap} />
          <Skeleton height={220} radius={radius.xxl} style={styles.sectionGap} />
          <Skeleton height={160} radius={radius.xl} />
        </View>
      </Screen>
    );
  }

  if (!quiz) {
    return (
      <Screen>
        <Header title={t('quiz.details.title')} showBack />
      </Screen>
    );
  }

  const bestScore = quizScores[quiz.id] ?? quiz.bestScore;
  const attempts = (quiz.attempts ?? 0) + (quizAttempts[quiz.id]?.length ?? 0);
  const bestPercent = bestScore == null ? null : Math.round(bestScore * 100);

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('quiz.details.title')} showBack />

        <FadeSlideIn delay={40} style={styles.sectionGap}>
          <View style={[styles.heroWrapper, shadows.lg]}>
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.hero}
            >
              <Row style={styles.heroTop}>
                <View style={styles.heroIcon}>
                  <Ionicons name={quiz.subject?.icon ?? 'clipboard-outline'} size={30} color={colors.white} />
                </View>
                <Badge label={quiz.subject?.name} variant="neutral" />
              </Row>
              <Text style={styles.heroTitle}>{quiz.title}</Text>
              <Text style={styles.heroSubtitle}>{t('quiz.details.resumeNote')}</Text>
              <ProgressBar
                progress={bestScore ?? 0}
                height={8}
                color={colors.white}
                trackColor="rgba(255,255,255,0.28)"
                label={bestPercent == null ? t('quiz.meta.noScore') : t('quiz.meta.bestScore', { score: bestPercent })}
              />
            </LinearGradient>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={90} style={styles.sectionGap}>
          <View style={styles.statsGrid}>
            <StatItem icon="time-outline" label={t('quiz.meta.duration', { count: quiz.durationMinutes })} value={t('quiz.meta.questions', { count: quiz.questionsCount })} />
            <StatItem icon="ribbon-outline" label={t('quiz.meta.passingScore', { score: Math.round(quiz.passingScore * 100) })} value={t('quiz.meta.attempts', { count: attempts })} />
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={130} style={styles.sectionGap}>
          <SectionHeader title={t('quiz.details.instructions')} />
          <Card>
            <View style={styles.instructions}>
              {quiz.instructions.map((instruction, index) => (
                <Row key={instruction} style={styles.instructionRow}>
                  <View style={styles.instructionNumber}>
                    <Text style={styles.instructionNumberText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.instructionText}>{instruction}</Text>
                </Row>
              ))}
            </View>
          </Card>
        </FadeSlideIn>

        <FadeSlideIn delay={170}>
          <Button
            title={t('quiz.details.start')}
            size="lg"
            onPress={() => router.push({ pathname: '/quiz-taking', params: { quizId: quiz.id } })}
          />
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
    padding: spacing.lg,
    gap: spacing.md,
  },
  heroTop: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: typography.size.xl,
    lineHeight: typography.lineHeight.xl,
    fontWeight: typography.weight.bold,
    color: colors.white,
  },
  heroSubtitle: {
    fontSize: typography.size.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statItem: {
    flex: 1,
    minHeight: 112,
    gap: spacing.xs,
  },
  statLabel: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },
  statValue: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  instructions: {
    gap: spacing.sm,
  },
  instructionRow: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  instructionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  instructionNumberText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
    color: colors.primary,
  },
  instructionText: {
    flex: 1,
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    color: colors.text,
  },
});
