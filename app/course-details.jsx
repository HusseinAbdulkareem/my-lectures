import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import SectionHeader from '../components/layout/SectionHeader';
import EmptyState from '../components/layout/EmptyState';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Text from '../components/ui/Text';
import Avatar from '../components/ui/Avatar';
import ProgressBar from '../components/ui/ProgressBar';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import { useLanguage } from '../hooks/useLanguage';
import courseService from '../services/courseService';
import teacherService from '../services/teacherService';
import { colors, radius, shadows, spacing, typography } from '../theme';

function LectureCard({ lecture, index, onPress }) {
  const { t } = useLanguage();
  const statusLabel = lecture.completed
    ? t('subjectsPage.stats.completed')
    : lecture.progress > 0
    ? t('lectureDetails.progressSection.remaining')
    : t('courseDetails.lecture.status.notStarted');
  const statusVariant = lecture.completed ? 'success' : lecture.progress > 0 ? 'warning' : 'neutral';

  return (
    <Card onPress={onPress} style={styles.lectureCard}>
      <Row style={styles.lectureTopRow}>
        <View style={styles.lectureNumber}>
          <Text style={styles.lectureNumberText}>{index + 1}</Text>
        </View>
        <View style={styles.lectureInfo}>
          <Text style={styles.lectureTitle} numberOfLines={2}>
            {lecture.title}
          </Text>
          <Row style={styles.lectureMetaLeft}>
            <Ionicons name="time-outline" size={14} color={colors.subtitle} />
            <Text style={styles.lectureMetaText}>
              {t('courseDetails.lecture.minutes', { count: lecture.durationMinutes })}
            </Text>
          </Row>
        </View>
      </Row>

      <Row style={styles.lectureMetaRow}>
        <Badge label={statusLabel} variant={statusVariant} />
        <Button title={t('home.freeLectures.watch')} size="sm" fullWidth={false} onPress={onPress} />
      </Row>
    </Card>
  );
}

export default function CourseDetailsScreen() {
  const { t } = useLanguage();
  const { subjectId } = useLocalSearchParams();

  const [isLoading, setIsLoading] = useState(true);
  const [subject, setSubject] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [teacher, setTeacher] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadCourse() {
      setIsLoading(true);
      const subjectResult = await courseService.getSubjectById(subjectId);
      const lecturesResult = await courseService.getLecturesBySubject(subjectId);
      const teacherResult = subjectResult ? await teacherService.getTeacherById(subjectResult.teacherId) : null;

      if (!isMounted) return;

      setSubject(subjectResult);
      setLectures(lecturesResult);
      setTeacher(teacherResult);
      setIsLoading(false);
    }

    loadCourse();

    return () => {
      isMounted = false;
    };
  }, [subjectId]);

  const completedLectureCount = subject ? Math.round(subject.lecturesCount * subject.progress) : 0;
  const estimatedDuration = useMemo(
    () => lectures.reduce((total, lecture) => total + (lecture.durationMinutes ?? 0), 0),
    [lectures]
  );

  const handleLecturePress = (lecture) => {
    router.push({ pathname: '/lecture-details', params: { lectureId: lecture.id } });
  };

  const stageTitle = subject ? t(`auth.stage.stage${subject.year}.title`) : '';

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={180} style={{ marginBottom: spacing.lg }} />
          <Skeleton height={200} radius={radius.xxl} style={styles.sectionGap} />
          <Skeleton height={110} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={140} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={140} radius={radius.xl} style={styles.sectionGap} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header
          title={subject?.name}
          showBack
          right={
            <>
              {subject && <Badge label={stageTitle} variant="primary" />}
              <Pressable
                onPress={() => router.push('/notifications')}
                hitSlop={8}
                style={styles.iconButton}
                accessibilityRole="button"
                accessibilityLabel={t('common.notifications')}
              >
                <Ionicons name="notifications-outline" size={18} color={colors.text} />
              </Pressable>
            </>
          }
        />

          {subject && (
            <FadeSlideIn delay={30} style={styles.sectionGap}>
              <View style={[styles.heroWrapper, shadows.lg]}>
                <LinearGradient
                  colors={[colors.primary, colors.secondary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.hero}
                >
                  <Row style={styles.heroTopRow}>
                    <View style={styles.heroIconWrapper}>
                      <Ionicons name={subject.icon} size={32} color={colors.white} />
                    </View>
                    <Badge label={stageTitle} variant="primary" />
                  </Row>

                  <Text style={styles.heroCategory}>{t(`subjectsPage.categories.${subject.category}`)}</Text>
                  <Text style={styles.heroName}>{subject.name}</Text>
                  <Text style={styles.heroDescription}>{subject.description}</Text>

                  <Row style={styles.heroProgressRow}>
                    <Text style={styles.heroProgressValue}>{Math.round(subject.progress * 100)}%</Text>
                    <Text style={styles.heroProgressLabel}>{t('subjectsPage.stats.overallProgress')}</Text>
                  </Row>
                  <ProgressBar
                    progress={subject.progress}
                    height={8}
                    color={colors.white}
                    trackColor="rgba(255,255,255,0.3)"
                  />

                  <Row style={styles.heroStatsRow}>
                    <Row style={styles.heroStat}>
                      <Ionicons name="book-outline" size={16} color={colors.white} />
                      <Text style={styles.heroStatText}>
                        {t('subjectsPage.card.lectures', {
                          completed: completedLectureCount,
                          total: subject.lecturesCount,
                        })}
                      </Text>
                    </Row>
                    <Row style={styles.heroStat}>
                      <Ionicons name="time-outline" size={16} color={colors.white} />
                      <Text style={styles.heroStatText}>
                        {t('courseDetails.lecture.minutes', { count: estimatedDuration })}
                      </Text>
                    </Row>
                  </Row>
                </LinearGradient>
              </View>
            </FadeSlideIn>
          )}

          <FadeSlideIn delay={80} style={styles.sectionGap}>
            <Row style={styles.overviewStatsRow}>
              <Card style={styles.overviewStatCard}>
                <Ionicons name="book-outline" size={20} color={colors.primary} />
                <Text style={styles.overviewStatValue}>{subject?.lecturesCount ?? lectures.length}</Text>
                <Text style={styles.overviewStatLabel}>{t('courseDetails.overview.lectures')}</Text>
              </Card>
              <Card style={styles.overviewStatCard}>
                <Ionicons name="time-outline" size={20} color={colors.secondary} />
                <Text style={styles.overviewStatValue}>
                  {t('courseDetails.lecture.minutes', { count: estimatedDuration })}
                </Text>
                <Text style={styles.overviewStatLabel}>{t('lectureDetails.info.duration')}</Text>
              </Card>
              <Card style={styles.overviewStatCard}>
                <Ionicons name="trending-up-outline" size={20} color={colors.success} />
                <Text style={styles.overviewStatValue}>{Math.round((subject?.progress ?? 0) * 100)}%</Text>
                <Text style={styles.overviewStatLabel}>{t('common.progress')}</Text>
              </Card>
            </Row>
          </FadeSlideIn>

          {teacher && (
            <FadeSlideIn delay={130} style={styles.sectionGap}>
              <SectionHeader title={t('courseDetails.teacherSection.title')} />
              <Card>
                <Row style={styles.teacherRow}>
                  <Avatar name={teacher.name} size={56} />
                  <View style={styles.teacherInfo}>
                    <Text style={styles.teacherName}>{teacher.name}</Text>
                    <Text style={styles.teacherSpecialty}>{teacher.specialty}</Text>
                    <Text style={styles.teacherDescription}>
                      {t('courseDetails.teacherSection.description', { specialty: teacher.specialty })}
                    </Text>
                  </View>
                </Row>
              </Card>
            </FadeSlideIn>
          )}

          <FadeSlideIn delay={180} style={styles.sectionGapLast}>
            <SectionHeader title={t('courseDetails.lecturesSection.title')} />
            {lectures.length === 0 ? (
              <EmptyState icon="file-tray-outline" title={t('courseDetails.lecturesSection.empty')} />
            ) : (
              <View style={styles.lectureList}>
                {lectures.map((lecture, index) => (
                  <LectureCard
                    key={lecture.id}
                    lecture={lecture}
                    index={index}
                    onPress={() => handleLecturePress(lecture)}
                  />
                ))}
              </View>
            )}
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
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },

  heroWrapper: {
    borderRadius: radius.xxl,
    overflow: 'hidden',
  },
  hero: {
    padding: spacing.lg,
  },
  heroTopRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  heroIconWrapper: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCategory: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: 'rgba(255,255,255,0.85)',
    textTransform: 'uppercase',
  },
  heroName: {
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
    color: colors.white,
    marginTop: spacing.xxs,
  },
  heroDescription: {
    fontSize: typography.size.sm,
    color: 'rgba(255,255,255,0.85)',
    marginTop: spacing.xxs,
    marginBottom: spacing.lg,
  },
  heroProgressRow: {
    alignItems: 'flex-end',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  heroProgressValue: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.white,
  },
  heroProgressLabel: {
    fontSize: typography.size.xs,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: 3,
  },
  heroStatsRow: {
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  heroStat: {
    alignItems: 'center',
    gap: spacing.xxs,
  },
  heroStatText: {
    fontSize: typography.size.xs,
    color: colors.white,
  },

  overviewStatsRow: {
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  overviewStatCard: {
    flex: 1,
    minWidth: 120,
    gap: spacing.xxs,
  },
  overviewStatValue: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  overviewStatLabel: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },

  lectureList: {
    gap: spacing.sm,
  },
  lectureCard: {},
  lectureTopRow: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  lectureNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lectureNumberText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
    color: colors.primary,
  },
  lectureInfo: {
    flex: 1,
  },
  lectureTitle: {
    flex: 1,
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  lectureMetaRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  lectureMetaLeft: {
    alignItems: 'center',
    gap: spacing.xxs,
  },
  lectureMetaText: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },

  teacherRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  teacherInfo: {
    flex: 1,
  },
  teacherName: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  teacherSpecialty: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
    marginTop: 2,
  },
  teacherDescription: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: spacing.xxs,
  },
});
