import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import SectionHeader from '../../components/layout/SectionHeader';
import EmptyState from '../../components/layout/EmptyState';
import Row from '../../components/layout/Row';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Text from '../../components/ui/Text';
import ProgressBar from '../../components/ui/ProgressBar';
import FadeSlideIn from '../../components/ui/FadeSlideIn';
import Skeleton from '../../components/ui/Skeleton';
import SearchInput from '../../components/ui/SearchInput';
import BottomSheet from '../../components/ui/BottomSheet';
import { useLanguage } from '../../hooks/useLanguage';
import useAppStore from '../../store/appStore';
import useProgressStore from '../../store/progressStore';
import courseService from '../../services/courseService';
import quizService from '../../services/quizService';
import { colors, radius, spacing, typography } from '../../theme';

const CATEGORY_ORDER = ['basicSciences', 'laboratory', 'clinicalSciences'];

const STAGES = [
  { year: 1, icon: 'book-outline' },
  { year: 2, icon: 'flask-outline' },
  { year: 3, icon: 'body-outline' },
  { year: 4, icon: 'pulse-outline' },
  { year: 5, icon: 'medkit-outline' },
  { year: 6, icon: 'ribbon-outline' },
];

function StageOption({ year, icon, isSelected, onPress }) {
  const { t } = useLanguage();
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withTiming(isSelected ? 1.02 : 1, { duration: 200 });
  }, [isSelected]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animatedStyle}>
      <Card
        onPress={onPress}
        elevated={false}
        style={[styles.stageOption, isSelected && styles.stageOptionSelected]}
      >
        <Row style={styles.stageOptionRow}>
          <View style={[styles.stageOptionIcon, isSelected && styles.stageOptionIconSelected]}>
            <Ionicons name={icon} size={20} color={isSelected ? colors.white : colors.primary} />
          </View>
          <View style={styles.stageOptionText}>
            <Text style={styles.stageOptionTitle}>{t(`auth.stage.stage${year}.title`)}</Text>
            <Text style={styles.stageOptionSubtitle}>{t(`auth.stage.stage${year}.subtitle`)}</Text>
          </View>
          {isSelected && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
        </Row>
      </Card>
    </Animated.View>
  );
}

function SubjectCard({ subject, hasFreeLecture, quizCount, cardWidth, onPress }) {
  const { t } = useLanguage();
  const completed = Math.round(subject.lecturesCount * subject.progress);

  return (
    <Card onPress={onPress} style={[{ width: cardWidth }, subject.locked && styles.cardLocked]}>
      <View style={[styles.subjectIcon, { backgroundColor: `${subject.color}22` }]}>
        <Ionicons name={subject.icon} size={26} color={subject.color} />
      </View>

      <Text style={styles.subjectName} numberOfLines={1}>
        {subject.name}
      </Text>
      <Text style={styles.subjectDescription} numberOfLines={2}>
        {subject.description}
      </Text>

      <ProgressBar progress={subject.progress} height={6} style={styles.subjectProgress} />

      <Text style={styles.subjectMeta}>
        {t('subjectsPage.card.lectures', { completed, total: subject.lecturesCount })}
      </Text>
      <Text style={styles.subjectMeta}>{t('subjectsPage.card.quizzes', { count: quizCount })}</Text>

      {subject.locked ? (
        <Badge label={t('subjectsPage.card.locked')} variant="neutral" style={styles.subjectBadge} />
      ) : (
        hasFreeLecture && (
          <Badge label={t('subjectsPage.card.free')} variant="success" style={styles.subjectBadge} />
        )
      )}
    </Card>
  );
}

function MiniSubjectCard({ subject, onPress }) {
  return (
    <Card onPress={onPress} style={styles.miniCard}>
      <View style={[styles.miniIcon, { backgroundColor: `${subject.color}22` }]}>
        <Ionicons name={subject.icon} size={22} color={subject.color} />
      </View>
      <Text style={styles.miniName} numberOfLines={1}>
        {subject.name}
      </Text>
      <Badge label={`${Math.round(subject.progress * 100)}%`} variant="primary" style={styles.miniBadge} />
    </Card>
  );
}

export default function SubjectsScreen() {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const searchInputRef = useRef(null);

  const selectedYear = useAppStore((state) => state.selectedYear);
  const setYear = useAppStore((state) => state.setYear);
  const recentSubjectIds = useProgressStore((state) => state.recentSubjectIds);
  const markSubjectOpened = useProgressStore((state) => state.markSubjectOpened);

  const [isLoading, setIsLoading] = useState(true);
  const [subjects, setSubjects] = useState([]);
  const [lecturesBySubject, setLecturesBySubject] = useState({});
  const [quizzesBySubject, setQuizzesBySubject] = useState({});
  const [query, setQuery] = useState('');
  const [isStageSheetOpen, setIsStageSheetOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadSubjects() {
      setIsLoading(true);
      const subjectList = await courseService.getSubjects({ year: selectedYear });
      const [lecturesPerSubject, quizzesPerSubject] = await Promise.all([
        Promise.all(subjectList.map((subject) => courseService.getLecturesBySubject(subject.id))),
        Promise.all(subjectList.map((subject) => quizService.getQuizzesBySubject(subject.id))),
      ]);

      if (!isMounted) return;

      const lecturesMap = {};
      const quizzesMap = {};
      subjectList.forEach((subject, index) => {
        lecturesMap[subject.id] = lecturesPerSubject[index];
        quizzesMap[subject.id] = quizzesPerSubject[index];
      });

      setSubjects(subjectList);
      setLecturesBySubject(lecturesMap);
      setQuizzesBySubject(quizzesMap);
      setIsLoading(false);
    }

    loadSubjects();

    return () => {
      isMounted = false;
    };
  }, [selectedYear]);

  const subjectById = useMemo(
    () => Object.fromEntries(subjects.map((subject) => [subject.id, subject])),
    [subjects]
  );

  const isSearching = query.trim().length > 0;

  const filteredSubjects = useMemo(() => {
    if (!isSearching) return subjects;
    const q = query.trim().toLowerCase();
    return subjects.filter((subject) => {
      if (subject.name.toLowerCase().includes(q)) return true;
      const subjectLectures = lecturesBySubject[subject.id] ?? [];
      return subjectLectures.some((lecture) => lecture.title.toLowerCase().includes(q));
    });
  }, [subjects, lecturesBySubject, query, isSearching]);

  const groupedByCategory = useMemo(
    () =>
      CATEGORY_ORDER.map((category) => ({
        category,
        items: filteredSubjects.filter((subject) => subject.category === category),
      })).filter((group) => group.items.length > 0),
    [filteredSubjects]
  );

  const totalSubjects = subjects.length;
  const completedSubjects = subjects.filter((subject) => subject.progress >= 1).length;
  const remainingSubjects = totalSubjects - completedSubjects;
  const totalLectureCount = subjects.reduce((sum, subject) => sum + subject.lecturesCount, 0);
  const completedLectureCount = subjects.reduce(
    (sum, subject) => sum + Math.round(subject.lecturesCount * subject.progress),
    0
  );
  const overallProgress = totalLectureCount ? completedLectureCount / totalLectureCount : 0;

  const statCards = [
    { key: 'subjects', icon: 'book-outline', value: `${totalSubjects}`, color: colors.primary },
    { key: 'completed', icon: 'checkmark-circle-outline', value: `${completedSubjects}`, color: colors.success },
    { key: 'remaining', icon: 'time-outline', value: `${remainingSubjects}`, color: colors.warning },
    {
      key: 'overallProgress',
      icon: 'trending-up-outline',
      value: `${Math.round(overallProgress * 100)}%`,
      color: colors.secondary,
    },
  ];

  const continueItem = useMemo(() => {
    for (const subject of subjects) {
      const subjectLectures = lecturesBySubject[subject.id] ?? [];
      const nextLecture = subjectLectures.find((lecture) => !lecture.completed);
      if (nextLecture) return { subject, lecture: nextLecture };
    }
    return null;
  }, [subjects, lecturesBySubject]);

  const recentSubjects = useMemo(
    () => recentSubjectIds.map((id) => subjectById[id]).filter(Boolean),
    [recentSubjectIds, subjectById]
  );

  const recommendedSubjects = useMemo(
    () =>
      [...subjects]
        .filter((subject) => subject.progress < 1 && !subject.locked)
        .sort((a, b) => a.progress - b.progress)
        .slice(0, 3),
    [subjects]
  );

  const columns = width >= 700 ? 3 : 2;
  const gridMaxWidth = 640;
  const effectiveWidth = Math.min(width, gridMaxWidth) - spacing.lg * 2;
  const gap = spacing.md;
  const cardWidth = (effectiveWidth - gap * (columns - 1)) / columns;

  const handleOpenSubject = (subject) => {
    markSubjectOpened(subject.id);
    router.push({ pathname: '/course-details', params: { subjectId: subject.id } });
  };

  const stageTitle = t(`auth.stage.stage${selectedYear}.title`);

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={160} style={{ marginBottom: spacing.xs }} />
          <Skeleton height={16} width={220} style={styles.sectionGap} />
          <Skeleton height={48} radius={radius.md} style={styles.sectionGap} />
          <Skeleton height={64} radius={radius.xl} style={styles.sectionGap} />
          <Row style={[styles.statsRow, styles.sectionGap]}>
            <Skeleton height={80} radius={radius.lg} style={styles.statSkeleton} />
            <Skeleton height={80} radius={radius.lg} style={styles.statSkeleton} />
            <Skeleton height={80} radius={radius.lg} style={styles.statSkeleton} />
            <Skeleton height={80} radius={radius.lg} style={styles.statSkeleton} />
          </Row>
          <Skeleton height={140} radius={radius.xl} style={styles.sectionGap} />
          <Row style={{ gap }}>
            <Skeleton height={200} radius={radius.xl} style={{ width: cardWidth }} />
            <Skeleton height={200} radius={radius.xl} style={{ width: cardWidth }} />
          </Row>
        </View>
      </Screen>
    );
  }

  return (
    <>
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Header
            title={t('subjectsPage.title')}
            subtitle={t('subjectsPage.subtitle')}
            right={
              <>
                <Pressable
                  onPress={() => searchInputRef.current?.focus()}
                  hitSlop={8}
                  style={styles.iconButton}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.search')}
                >
                  <Ionicons name="search-outline" size={20} color={colors.text} />
                </Pressable>
                <Pressable
                  onPress={() => router.push('/notifications')}
                  hitSlop={8}
                  style={styles.iconButton}
                  accessibilityRole="button"
                  accessibilityLabel={t('common.notifications')}
                >
                  <Ionicons name="notifications-outline" size={20} color={colors.text} />
                </Pressable>
              </>
            }
          />

          <FadeSlideIn delay={30} style={styles.sectionGap}>
            <SearchInput
              inputRef={searchInputRef}
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => Keyboard.dismiss()}
            />
          </FadeSlideIn>

          <FadeSlideIn delay={60} style={styles.sectionGap}>
            <Card>
              <Row style={styles.stageRow}>
                <Row style={styles.stageRowLeft}>
                  <View style={styles.stageIcon}>
                    <Ionicons name="school-outline" size={20} color={colors.primary} />
                  </View>
                  <Text style={styles.stageValue}>{stageTitle}</Text>
                </Row>
                <Button
                  title={t('subjectsPage.changeStage')}
                  variant="outline"
                  size="sm"
                  fullWidth={false}
                  onPress={() => setIsStageSheetOpen(true)}
                />
              </Row>
            </Card>
          </FadeSlideIn>

          {!isSearching && (
            <FadeSlideIn delay={90} style={styles.sectionGap}>
              <Row style={styles.statsRow}>
                {statCards.map((stat) => (
                  <Card key={stat.key} style={styles.statCard}>
                    <Ionicons name={stat.icon} size={20} color={stat.color} />
                    <Text style={styles.statValue}>{stat.value}</Text>
                    <Text style={styles.statLabel}>{t(`subjectsPage.stats.${stat.key}`)}</Text>
                  </Card>
                ))}
              </Row>
            </FadeSlideIn>
          )}

          {!isSearching && (
            <FadeSlideIn delay={120} style={styles.sectionGap}>
              <SectionHeader title={t('home.continueLearning.title')} />
              {continueItem ? (
                <Card onPress={() => handleOpenSubject(continueItem.subject)}>
                  <Row style={styles.continueRow}>
                    <View
                      style={[styles.continueThumb, { backgroundColor: `${continueItem.subject.color}22` }]}
                    >
                      <Ionicons name={continueItem.subject.icon} size={30} color={continueItem.subject.color} />
                    </View>
                    <View style={styles.continueInfo}>
                      <Text style={styles.continueSubjectName}>{continueItem.subject.name}</Text>
                      <Text style={styles.continueLectureTitle} numberOfLines={1}>
                        {continueItem.lecture.title}
                      </Text>
                      <ProgressBar progress={continueItem.subject.progress} height={6} />
                    </View>
                  </Row>
                  <Button
                    title={t('home.continueLearning.continue')}
                    onPress={() => handleOpenSubject(continueItem.subject)}
                  />
                </Card>
              ) : (
                <EmptyState icon="checkmark-done-circle-outline" title={t('home.continueLearning.allCaughtUp')} />
              )}
            </FadeSlideIn>
          )}

          {groupedByCategory.length === 0 ? (
            <FadeSlideIn delay={150} style={styles.sectionGap}>
              {isSearching ? (
                <EmptyState
                  icon="search-outline"
                  title={t('subjectsPage.searchEmpty.title')}
                  subtitle={t('subjectsPage.searchEmpty.subtitle')}
                />
              ) : (
                <EmptyState
                  icon="school-outline"
                  title={t('subjectsPage.empty.title')}
                  subtitle={t('subjectsPage.empty.subtitle')}
                />
              )}
            </FadeSlideIn>
          ) : (
            groupedByCategory.map((group, index) => (
              <FadeSlideIn key={group.category} delay={150 + index * 50} style={styles.sectionGap}>
                <SectionHeader title={t(`subjectsPage.categories.${group.category}`)} />
                <Row style={[styles.grid, { gap }]}>
                  {group.items.map((subject) => {
                    const subjectLectures = lecturesBySubject[subject.id] ?? [];
                    const hasFreeLecture = subjectLectures.some((lecture) => lecture.isFree);
                    const quizCount = (quizzesBySubject[subject.id] ?? []).length;

                    return (
                      <SubjectCard
                        key={subject.id}
                        subject={subject}
                        hasFreeLecture={hasFreeLecture}
                        quizCount={quizCount}
                        cardWidth={cardWidth}
                        onPress={() => handleOpenSubject(subject)}
                      />
                    );
                  })}
                </Row>
              </FadeSlideIn>
            ))
          )}

          {!isSearching && recentSubjects.length > 0 && (
            <FadeSlideIn delay={400} style={styles.sectionGap}>
              <SectionHeader title={t('subjectsPage.recentActivity.title')} />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={[styles.horizontalList, { gap }]}
              >
                {recentSubjects.map((subject) => (
                  <MiniSubjectCard key={subject.id} subject={subject} onPress={() => handleOpenSubject(subject)} />
                ))}
              </ScrollView>
            </FadeSlideIn>
          )}

          {!isSearching && recommendedSubjects.length > 0 && (
            <FadeSlideIn delay={430} style={styles.sectionGapLast}>
              <SectionHeader title={t('subjectsPage.recommended.title')} />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={[styles.horizontalList, { gap }]}
              >
                {recommendedSubjects.map((subject) => (
                  <MiniSubjectCard key={subject.id} subject={subject} onPress={() => handleOpenSubject(subject)} />
                ))}
              </ScrollView>
            </FadeSlideIn>
          )}
        </View>
      </Screen>

      <BottomSheet visible={isStageSheetOpen} onClose={() => setIsStageSheetOpen(false)}>
        <Text style={styles.sheetTitle}>{t('subjectsPage.selectStage')}</Text>
        <View style={styles.sheetList}>
          {STAGES.map((stage) => (
            <StageOption
              key={stage.year}
              year={stage.year}
              icon={stage.icon}
              isSelected={selectedYear === stage.year}
              onPress={() => {
                setYear(stage.year);
                setIsStageSheetOpen(false);
              }}
            />
          ))}
        </View>
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  sectionGapLast: {
    marginBottom: spacing.md,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },

  stageRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stageRowLeft: {
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  stageIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageValue: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },

  statsRow: {
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    width: '47%',
    alignItems: 'flex-start',
    gap: spacing.xxs,
  },
  statSkeleton: {
    width: '47%',
  },
  statValue: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
    marginTop: spacing.xxs,
  },
  statLabel: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },

  continueRow: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  continueThumb: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueInfo: {
    flex: 1,
    gap: spacing.xxs,
  },
  continueSubjectName: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.primary,
    textTransform: 'uppercase',
  },
  continueLectureTitle: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },

  grid: {
    flexWrap: 'wrap',
  },
  cardLocked: {
    opacity: 0.65,
  },
  subjectIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  subjectName: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  subjectDescription: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: 2,
    marginBottom: spacing.sm,
    minHeight: typography.lineHeight.xs * 2,
  },
  subjectProgress: {
    marginBottom: spacing.sm,
  },
  subjectMeta: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginBottom: 2,
  },
  subjectBadge: {
    marginTop: spacing.xs,
  },

  horizontalList: {
    flexDirection: 'row',
  },
  miniCard: {
    width: 130,
  },
  miniIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  miniName: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  miniBadge: {
    alignSelf: 'flex-start',
  },

  sheetTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  sheetList: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  stageOption: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  stageOptionSelected: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  stageOptionRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  stageOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stageOptionIconSelected: {
    backgroundColor: colors.primary,
  },
  stageOptionText: {
    flex: 1,
  },
  stageOptionTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  stageOptionSubtitle: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: 2,
  },
});
