import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import SectionHeader from '../../components/layout/SectionHeader';
import EmptyState from '../../components/layout/EmptyState';
import Row from '../../components/layout/Row';
import Card from '../../components/ui/Card';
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
import teacherService from '../../services/teacherService';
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

function SubjectCard({ subject, teacherName, cardWidth, onPress }) {
  const { t } = useLanguage();
  const completed = Math.round(subject.lecturesCount * subject.progress);

  return (
    <Card onPress={onPress} style={[styles.subjectCard, { width: cardWidth }]}>
      <View style={[styles.subjectIcon, { backgroundColor: `${subject.color}22` }]}>
        <Ionicons name={subject.icon} size={26} color={subject.color} />
      </View>

      <Text style={styles.subjectName} numberOfLines={1}>
        {subject.name}
      </Text>

      <ProgressBar progress={subject.progress} height={6} style={styles.subjectProgress} />

      <Text style={styles.subjectMeta}>
        {t('subjectsPage.card.lectures', { completed, total: subject.lecturesCount })}
      </Text>
      <Text style={styles.subjectMeta}>{Math.round(subject.progress * 100)}%</Text>
      {teacherName && (
        <Text style={styles.subjectTeacher} numberOfLines={1}>
          {teacherName}
        </Text>
      )}
    </Card>
  );
}

export default function SubjectsScreen() {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const searchInputRef = useRef(null);

  const selectedYear = useAppStore((state) => state.selectedYear);
  const setYear = useAppStore((state) => state.setYear);
  const markSubjectOpened = useProgressStore((state) => state.markSubjectOpened);

  const [isLoading, setIsLoading] = useState(true);
  const [subjects, setSubjects] = useState([]);
  const [teachersBySubject, setTeachersBySubject] = useState({});
  const [query, setQuery] = useState('');
  const [isStageSheetOpen, setIsStageSheetOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadSubjects() {
      setIsLoading(true);
      const subjectList = await courseService.getSubjects({ year: selectedYear });
      const teacherList = await Promise.all(
        subjectList.map((subject) =>
          subject.teacherId ? teacherService.getTeacherById(subject.teacherId) : Promise.resolve(null)
        )
      );

      if (!isMounted) return;

      const teacherMap = {};
      subjectList.forEach((subject, index) => {
        teacherMap[subject.id] = teacherList[index];
      });

      setSubjects(subjectList);
      setTeachersBySubject(teacherMap);
      setIsLoading(false);
    }

    loadSubjects();

    return () => {
      isMounted = false;
    };
  }, [selectedYear]);

  const isSearching = query.trim().length > 0;

  const filteredSubjects = useMemo(() => {
    if (!isSearching) return subjects;
    const q = query.trim().toLowerCase();
    return subjects.filter((subject) => {
      if (subject.name.toLowerCase().includes(q)) return true;
      const teacher = teachersBySubject[subject.id];
      return teacher?.name?.toLowerCase().includes(q);
    });
  }, [subjects, teachersBySubject, query, isSearching]);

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
                  {group.items.map((subject) => (
                    <SubjectCard
                      key={subject.id}
                      subject={subject}
                      teacherName={teachersBySubject[subject.id]?.name}
                      cardWidth={cardWidth}
                      onPress={() => handleOpenSubject(subject)}
                    />
                  ))}
                </Row>
              </FadeSlideIn>
            ))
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

  grid: {
    flexWrap: 'wrap',
  },
  subjectCard: {
    gap: spacing.xxs,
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
  subjectProgress: {
    marginVertical: spacing.xs,
  },
  subjectMeta: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginBottom: 2,
  },
  subjectTeacher: {
    fontSize: typography.size.xs,
    color: colors.primary,
    marginTop: spacing.xxs,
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
