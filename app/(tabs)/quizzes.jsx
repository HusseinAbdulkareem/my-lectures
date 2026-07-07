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
import FadeSlideIn from '../../components/ui/FadeSlideIn';
import Skeleton from '../../components/ui/Skeleton';
import { useLanguage } from '../../hooks/useLanguage';
import useAppStore from '../../store/appStore';
import useProgressStore from '../../store/progressStore';
import quizService from '../../services/quizService';
import { colors, radius, spacing, typography } from '../../theme';

const FILTERS = ['all', 'notStarted', 'completed', 'needsReview'];
const TABLET_BREAKPOINT = spacing.huge * 13 + spacing.xxl;
const CONTENT_MAX_WIDTH = spacing.huge * 16;
const QUIZ_CARD_HEIGHT = spacing.huge * 4;

function getQuizProgress(quiz, score, localAttempts) {
  const bestScore = score ?? quiz.bestScore;
  const attempts = (quiz.attempts ?? 0) + localAttempts;
  const status =
    attempts === 0 ? 'notStarted' : bestScore >= quiz.passingScore ? 'completed' : 'needsReview';

  return { bestScore, attempts, status };
}

function QuizCard({ quiz, progress, width }) {
  const { t } = useLanguage();
  const passScore = Math.round(quiz.passingScore * 100);

  return (
    <Card
      onPress={() => router.push({ pathname: '/quiz-details', params: { quizId: quiz.id } })}
      style={[styles.quizCard, { width }]}
      accessibilityRole="button"
      accessibilityLabel={quiz.title}
    >
      <View style={styles.quizCardBody}>
        <View style={styles.quizHeader}>
          <Badge label={quiz.subject?.name ?? t('quiz.meta.subject')} variant="primary" />
          <Text style={styles.quizTitle} numberOfLines={2}>
            {quiz.title}
          </Text>
        </View>

        <View style={styles.metaGrid}>
          <Row style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="create-outline" size={typography.size.sm} color={colors.primary} />
              <Text style={styles.metaText} numberOfLines={1}>{t('quiz.meta.questions', { count: quiz.questionsCount })}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={typography.size.sm} color={colors.primary} />
              <Text style={styles.metaText} numberOfLines={1}>{t('quiz.meta.duration', { count: quiz.durationMinutes })}</Text>
            </View>
          </Row>
          <Row style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Ionicons name="trophy-outline" size={typography.size.sm} color={colors.primary} />
              <Text style={styles.metaText} numberOfLines={1}>{t('quiz.meta.passingScore', { score: passScore })}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="repeat-outline" size={typography.size.sm} color={colors.primary} />
              <Text style={styles.metaText} numberOfLines={1}>{t('quiz.meta.attempts', { count: progress.attempts })}</Text>
            </View>
          </Row>
        </View>
      </View>

      <Button
        title={t('courseDetails.quizzesSection.startQuiz')}
        size="sm"
        onPress={() => router.push({ pathname: '/quiz-details', params: { quizId: quiz.id } })}
        style={styles.startButton}
      />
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

  const columns = width >= TABLET_BREAKPOINT ? 3 : 2;
  const contentWidth = Math.min(width, CONTENT_MAX_WIDTH) - spacing.lg * 2;
  const cardWidth = (contentWidth - spacing.sm * (columns - 1)) / columns;

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={160} style={styles.skeletonGap} />
          <Skeleton height={48} radius={radius.md} style={styles.sectionGap} />
          <Skeleton height={44} radius={radius.pill} style={styles.sectionGap} />
          <Skeleton height={QUIZ_CARD_HEIGHT} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={QUIZ_CARD_HEIGHT} radius={radius.xl} style={styles.sectionGap} />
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
    maxWidth: CONTENT_MAX_WIDTH,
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
    gap: spacing.sm,
  },
  quizCard: {
    justifyContent: 'space-between',
    height: QUIZ_CARD_HEIGHT,
    gap: spacing.sm,
  },
  quizCardBody: {
    flex: 1,
    gap: spacing.sm,
  },
  quizHeader: {
    gap: spacing.xs,
  },
  quizTitle: {
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  metaGrid: {
    gap: spacing.xs,
  },
  metaRow: {
    gap: spacing.xs,
  },
  metaItem: {
    flex: 1,
    minHeight: spacing.xxl,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
  metaText: {
    flex: 1,
    fontSize: typography.size.xs,
    lineHeight: typography.lineHeight.xs,
    color: colors.subtitle,
  },
  startButton: {
    minHeight: spacing.xxl + spacing.xs,
  },
});
