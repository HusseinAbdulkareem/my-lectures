import { useEffect, useMemo, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import SectionHeader from '../../components/layout/SectionHeader';
import EmptyState from '../../components/layout/EmptyState';
import Row from '../../components/layout/Row';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Chip from '../../components/ui/Chip';
import Text from '../../components/ui/Text';
import SearchInput from '../../components/ui/SearchInput';
import ProgressBar from '../../components/ui/ProgressBar';
import FadeSlideIn from '../../components/ui/FadeSlideIn';
import Skeleton from '../../components/ui/Skeleton';
import { useLanguage } from '../../hooks/useLanguage';
import useAppStore from '../../store/appStore';
import useProgressStore from '../../store/progressStore';
import quizService from '../../services/quizService';
import { colors, radius, spacing, typography } from '../../theme';

const FILTERS = ['all', 'notStarted', 'completed', 'needsReview'];

function getQuizProgress(quiz, score, localAttempts) {
  const bestScore = score ?? quiz.bestScore;
  const attempts = (quiz.attempts ?? 0) + localAttempts;
  const status =
    attempts === 0 ? 'notStarted' : bestScore >= quiz.passingScore ? 'completed' : 'needsReview';

  return { bestScore, attempts, status };
}

function QuizCard({ quiz, progress, width }) {
  const { t } = useLanguage();
  const statusVariant =
    progress.status === 'completed' ? 'success' : progress.status === 'needsReview' ? 'warning' : 'neutral';
  const percent = progress.bestScore == null ? 0 : Math.round(progress.bestScore * 100);

  return (
    <Card
      onPress={() => router.push({ pathname: '/quiz-details', params: { quizId: quiz.id } })}
      style={[styles.quizCard, { width }]}
      accessibilityRole="button"
      accessibilityLabel={quiz.title}
    >
      <Row style={styles.quizTopRow}>
        <View style={[styles.subjectIcon, { backgroundColor: `${quiz.subject?.color ?? colors.primary}22` }]}>
          <Ionicons name={quiz.subject?.icon ?? 'help-circle-outline'} size={22} color={quiz.subject?.color ?? colors.primary} />
        </View>
        <Badge label={t(`quiz.status.${progress.status}`)} variant={statusVariant} />
      </Row>

      <Text style={styles.subjectName} numberOfLines={1}>
        {quiz.subject?.name}
      </Text>
      <Text style={styles.quizTitle} numberOfLines={2}>
        {quiz.title}
      </Text>

      <View style={styles.metaGrid}>
        <Row style={styles.metaItem}>
          <Ionicons name="help-circle-outline" size={15} color={colors.subtitle} />
          <Text style={styles.metaText}>{t('quiz.meta.questions', { count: quiz.questionsCount })}</Text>
        </Row>
        <Row style={styles.metaItem}>
          <Ionicons name="time-outline" size={15} color={colors.subtitle} />
          <Text style={styles.metaText}>{t('quiz.meta.duration', { count: quiz.durationMinutes })}</Text>
        </Row>
        <Row style={styles.metaItem}>
          <Ionicons name="repeat-outline" size={15} color={colors.subtitle} />
          <Text style={styles.metaText}>{t('quiz.meta.attempts', { count: progress.attempts })}</Text>
        </Row>
        <Row style={styles.metaItem}>
          <Ionicons name="trophy-outline" size={15} color={colors.subtitle} />
          <Text style={styles.metaText}>
            {progress.bestScore == null ? t('quiz.meta.noScore') : t('quiz.meta.bestScore', { score: percent })}
          </Text>
        </Row>
      </View>

      <ProgressBar progress={progress.bestScore ?? 0} height={6} style={styles.progress} />
      <Button title={t('courseDetails.quizzesSection.startQuiz')} size="sm" onPress={() => router.push({ pathname: '/quiz-details', params: { quizId: quiz.id } })} />
    </Card>
  );
}

export default function QuizzesScreen() {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const selectedYear = useAppStore((state) => state.selectedYear);
  const quizScores = useProgressStore((state) => state.quizScores);
  const quizAttempts = useProgressStore((state) => state.quizAttempts);

  const [isLoading, setIsLoading] = useState(true);
  const [quizzes, setQuizzes] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let isMounted = true;

    async function loadQuizzes() {
      setIsLoading(true);
      const result = await quizService.getQuizzes();
      if (!isMounted) return;
      setQuizzes(result.filter((quiz) => !quiz.subject?.year || quiz.subject.year === selectedYear));
      setIsLoading(false);
    }

    loadQuizzes();

    return () => {
      isMounted = false;
    };
  }, [selectedYear]);

  const decoratedQuizzes = useMemo(
    () =>
      quizzes.map((quiz) => ({
        quiz,
        progress: getQuizProgress(quiz, quizScores[quiz.id], quizAttempts[quiz.id]?.length ?? 0),
      })),
    [quizzes, quizScores, quizAttempts]
  );

  const filteredQuizzes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return decoratedQuizzes.filter(({ quiz, progress }) => {
      const matchesFilter = filter === 'all' || progress.status === filter;
      const matchesSearch =
        !q ||
        quiz.title.toLowerCase().includes(q) ||
        quiz.subject?.name?.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [decoratedQuizzes, filter, query]);

  const grouped = useMemo(() => {
    const map = new Map();
    filteredQuizzes.forEach((item) => {
      const subjectId = item.quiz.subjectId;
      if (!map.has(subjectId)) {
        map.set(subjectId, { subject: item.quiz.subject, items: [] });
      }
      map.get(subjectId).items.push(item);
    });
    return Array.from(map.values());
  }, [filteredQuizzes]);

  const columns = width >= 760 ? 2 : 1;
  const contentWidth = Math.min(width, 720) - spacing.lg * 2;
  const cardWidth = columns === 2 ? (contentWidth - spacing.md) / 2 : contentWidth;

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={160} style={styles.skeletonGap} />
          <Skeleton height={48} radius={radius.md} style={styles.sectionGap} />
          <Skeleton height={44} radius={radius.pill} style={styles.sectionGap} />
          <Skeleton height={220} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={220} radius={radius.xl} style={styles.sectionGap} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('quiz.list.title')} subtitle={t('quiz.list.subtitle')} />

        <FadeSlideIn delay={30} style={styles.sectionGap}>
          <SearchInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('quiz.list.searchPlaceholder')}
            onSubmitEditing={() => Keyboard.dismiss()}
          />
        </FadeSlideIn>

        <FadeSlideIn delay={60} style={styles.sectionGap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
            {FILTERS.map((item) => (
              <Chip
                key={item}
                label={t(`quiz.filters.${item}`)}
                selected={filter === item}
                onPress={() => setFilter(item)}
              />
            ))}
          </ScrollView>
        </FadeSlideIn>

        {grouped.length === 0 ? (
          <EmptyState
            icon="clipboard-outline"
            title={t('quiz.list.emptyTitle')}
            subtitle={t('quiz.list.emptySubtitle')}
          />
        ) : (
          grouped.map((group, groupIndex) => (
            <FadeSlideIn key={group.subject?.id ?? groupIndex} delay={90 + groupIndex * 40} style={styles.sectionGap}>
              <SectionHeader
                title={group.subject?.name}
                actionLabel={t('quiz.list.bySubject', { count: group.items.length })}
              />
              <View style={styles.quizGrid}>
                {group.items.map(({ quiz, progress }) => (
                  <QuizCard key={quiz.id} quiz={quiz} progress={progress} width={cardWidth} />
                ))}
              </View>
            </FadeSlideIn>
          ))
        )}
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
    maxWidth: 720,
    alignSelf: 'center',
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  skeletonGap: {
    marginBottom: spacing.sm,
  },
  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingRight: spacing.xs,
  },
  quizGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  quizCard: {
    gap: spacing.xs,
  },
  quizTopRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  subjectIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectName: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.primary,
    textTransform: 'uppercase',
  },
  quizTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.text,
    minHeight: typography.lineHeight.md * 2,
  },
  metaGrid: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  metaItem: {
    alignItems: 'center',
    gap: spacing.xxs,
  },
  metaText: {
    flex: 1,
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },
  progress: {
    marginVertical: spacing.xs,
  },
});
