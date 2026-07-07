import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import EmptyState from '../../components/layout/EmptyState';
import Row from '../../components/layout/Row';
import Card from '../../components/ui/Card';
import Text from '../../components/ui/Text';
import ProgressBar from '../../components/ui/ProgressBar';
import FadeSlideIn from '../../components/ui/FadeSlideIn';
import Skeleton from '../../components/ui/Skeleton';
import SearchInput from '../../components/ui/SearchInput';
import { useLanguage } from '../../hooks/useLanguage';
import useAppStore from '../../store/appStore';
import useAuthStore from '../../store/authStore';
import useProgressStore from '../../store/progressStore';
import courseService from '../../services/courseService';
import teacherService from '../../services/teacherService';
import { colors, radius, spacing, typography } from '../../theme';

function SubjectCard({ subject, teacherName, cardWidth, onPress }) {
  const { t } = useLanguage();
  const completed = Math.round(subject.lecturesCount * subject.progress);
  const completionPercent = Math.round(subject.progress * 100);

  return (
    <Card onPress={onPress} style={[styles.subjectCard, { width: cardWidth }]}>
      <View style={styles.subjectContent}>
        <Text style={styles.subjectName} numberOfLines={2}>
          {subject.name}
        </Text>

        {teacherName && (
          <Text style={styles.subjectTeacher} numberOfLines={1}>
            {teacherName}
          </Text>
        )}

        <Text style={styles.subjectMeta}>
          {t('subjectsPage.card.lectures', { completed, total: subject.lecturesCount })}
        </Text>

        <ProgressBar progress={subject.progress} height={6} />

        <Text style={styles.subjectPercent}>{completionPercent}%</Text>
      </View>
    </Card>
  );
}

export default function SubjectsScreen() {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const searchInputRef = useRef(null);

  const selectedYear = useAppStore((state) => state.selectedYear);
  const authUser = useAuthStore((state) => state.user);
  const markSubjectOpened = useProgressStore((state) => state.markSubjectOpened);

  const [isLoading, setIsLoading] = useState(true);
  const [subjects, setSubjects] = useState([]);
  const [teachersBySubject, setTeachersBySubject] = useState({});
  const [query, setQuery] = useState('');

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

  const columns = 2;
  const gridMaxWidth = 640;
  const effectiveWidth = Math.min(width - spacing.lg * 2, gridMaxWidth);
  const gap = spacing.md;
  const cardWidth = (effectiveWidth - gap * (columns - 1)) / columns;

  const handleOpenSubject = (subject) => {
    markSubjectOpened(subject.id);
    router.push({ pathname: '/course-details', params: { subjectId: subject.id } });
  };

  const studentStageYear = authUser?.year ?? selectedYear;
  const stageTitle = t(`auth.stage.stage${studentStageYear}.title`);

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
            <Skeleton height={170} radius={radius.xl} style={{ width: cardWidth }} />
            <Skeleton height={170} radius={radius.xl} style={{ width: cardWidth }} />
          </Row>
        </View>
      </Screen>
    );
  }

  return (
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
          <Card style={styles.stageCard} accessibilityRole="text">
            <Text style={styles.stageLabel}>{t('subjectsPage.stageLabel')}</Text>
            <Text style={styles.stageValue}>{stageTitle}</Text>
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

        {filteredSubjects.length === 0 ? (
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
          <FadeSlideIn delay={150} style={styles.sectionGap}>
            <Row style={[styles.grid, { gap }]}>
              {filteredSubjects.map((subject) => (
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

  stageCard: {
    paddingVertical: spacing.sm,
    gap: spacing.xxs,
  },
  stageLabel: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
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
    height: 170,
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  subjectContent: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xs,
  },
  subjectName: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  subjectMeta: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },
  subjectTeacher: {
    fontSize: typography.size.xs,
    color: colors.primary,
  },
  subjectPercent: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
});
