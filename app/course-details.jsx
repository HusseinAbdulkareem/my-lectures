import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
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
import BottomSheet from '../components/ui/BottomSheet';
import Chip from '../components/ui/Chip';
import { useLanguage } from '../hooks/useLanguage';
import useAuthStore from '../store/authStore';
import courseService from '../services/courseService';
import quizService from '../services/quizService';
import teacherService from '../services/teacherService';
import attachmentService from '../services/attachmentService';
import { colors, radius, shadows, spacing, typography } from '../theme';

const FILTERS = ['all', 'free', 'completed', 'locked'];

function LectureCard({ lecture, index, isLocked, teacher, onPress }) {
  const { t } = useLanguage();
  const isPartial = lecture.progress > 0 && lecture.progress < 1;

  return (
    <Card onPress={onPress} style={[styles.lectureCard, isLocked && styles.lectureCardLocked]}>
      <Row style={styles.lectureTopRow}>
        <View style={styles.lectureNumber}>
          <Text style={styles.lectureNumberText}>{index + 1}</Text>
        </View>
        <View style={styles.lectureInfo}>
          <Row style={styles.lectureTitleRow}>
            <Text style={styles.lectureTitle} numberOfLines={1}>
              {lecture.title}
            </Text>
            <Ionicons
              name={lecture.type === 'video' ? 'play-circle-outline' : 'document-text-outline'}
              size={18}
              color={colors.subtitle}
            />
          </Row>
          <Text style={styles.lectureDescription} numberOfLines={2}>
            {lecture.description}
          </Text>
        </View>
      </Row>

      {isPartial && <ProgressBar progress={lecture.progress} height={6} style={styles.lectureProgress} />}

      <Row style={styles.lectureMetaRow}>
        <Row style={styles.lectureMetaLeft}>
          <Ionicons name="time-outline" size={14} color={colors.subtitle} />
          <Text style={styles.lectureMetaText}>
            {t('courseDetails.lecture.minutes', { count: lecture.durationMinutes })}
          </Text>
          {lecture.hasAttachment && <Ionicons name="attach-outline" size={14} color={colors.subtitle} />}
        </Row>

        <Row style={styles.lectureBadges}>
          {lecture.completed && (
            <Badge label={t('subjectsPage.stats.completed')} variant="success" style={styles.lectureBadge} />
          )}
          {lecture.isFree && (
            <Badge label={t('subjectsPage.card.free')} variant="primary" style={styles.lectureBadge} />
          )}
          {isLocked && (
            <Badge label={t('subjectsPage.card.locked')} variant="neutral" style={styles.lectureBadge} />
          )}
        </Row>
      </Row>

      {teacher && (
        <Row style={styles.lectureTeacherRow}>
          <Avatar name={teacher.name} size={20} />
          <Text style={styles.lectureTeacherName} numberOfLines={1}>
            {teacher.name}
          </Text>
        </Row>
      )}
    </Card>
  );
}

function QuizPreviewCard({ quiz }) {
  const { t } = useLanguage();
  const status = quiz.attempts === 0 ? 'notStarted' : quiz.bestScore >= 0.6 ? 'passed' : 'needsReview';
  const statusVariant = status === 'passed' ? 'success' : status === 'needsReview' ? 'warning' : 'neutral';

  return (
    <Card style={styles.quizCard}>
      <Text style={styles.quizTitle} numberOfLines={2}>
        {quiz.title}
      </Text>

      <Text style={styles.quizMetaText}>
        {t('courseDetails.quizzesSection.questions', { count: quiz.questionsCount })}
      </Text>
      <Text style={styles.quizMetaText}>{t('courseDetails.lecture.minutes', { count: quiz.durationMinutes })}</Text>
      <Text style={styles.quizMetaText}>
        {t('courseDetails.quizzesSection.attempts', { count: quiz.attempts })}
      </Text>

      <Badge label={t(`courseDetails.quizzesSection.status.${status}`)} variant={statusVariant} style={styles.quizBadge} />

      <Button
        title={t('courseDetails.quizzesSection.startQuiz')}
        size="sm"
        onPress={() => router.push({ pathname: '/quiz-details', params: { quizId: quiz.id } })}
      />
    </Card>
  );
}

function AttachmentCard({ attachment }) {
  return (
    <Card onPress={() => {}} style={styles.attachmentCard}>
      <View style={styles.attachmentIcon}>
        <Ionicons
          name={attachment.type === 'pdf' ? 'document-text-outline' : 'document-outline'}
          size={22}
          color={colors.primary}
        />
      </View>
      <Text style={styles.attachmentTitle} numberOfLines={2}>
        {attachment.title}
      </Text>
      <Text style={styles.attachmentSize}>{attachment.sizeLabel}</Text>
    </Card>
  );
}

export default function CourseDetailsScreen() {
  const { t } = useLanguage();
  const { subjectId } = useLocalSearchParams();
  const isSubscribed = useAuthStore((state) => state.isSubscribed);

  const [isLoading, setIsLoading] = useState(true);
  const [subject, setSubject] = useState(null);
  const [lectures, setLectures] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [teacher, setTeacher] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [isSubscriptionSheetOpen, setIsSubscriptionSheetOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadCourse() {
      setIsLoading(true);
      const subjectResult = await courseService.getSubjectById(subjectId);
      const [lecturesResult, quizzesResult, attachmentsResult] = await Promise.all([
        courseService.getLecturesBySubject(subjectId),
        quizService.getQuizzesBySubject(subjectId),
        attachmentService.getAttachmentsBySubject(subjectId),
      ]);
      const teacherResult = subjectResult ? await teacherService.getTeacherById(subjectResult.teacherId) : null;

      if (!isMounted) return;

      setSubject(subjectResult);
      setLectures(lecturesResult);
      setQuizzes(quizzesResult);
      setAttachments(attachmentsResult);
      setTeacher(teacherResult);
      setIsLoading(false);
    }

    loadCourse();

    return () => {
      isMounted = false;
    };
  }, [subjectId]);

  const isLectureLocked = (lecture) => !lecture.isFree && !isSubscribed;

  const filteredLectures = useMemo(() => {
    switch (activeFilter) {
      case 'free':
        return lectures.filter((lecture) => lecture.isFree);
      case 'completed':
        return lectures.filter((lecture) => lecture.completed);
      case 'locked':
        return lectures.filter((lecture) => isLectureLocked(lecture));
      default:
        return lectures;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lectures, activeFilter, isSubscribed]);

  const hasFreeLecture = lectures.some((lecture) => lecture.isFree);
  const completedLectureCount = subject ? Math.round(subject.lecturesCount * subject.progress) : 0;
  const continueLecture = useMemo(() => lectures.find((lecture) => !lecture.completed), [lectures]);

  const handleLecturePress = (lecture) => {
    if (isLectureLocked(lecture)) {
      setIsSubscriptionSheetOpen(true);
      return;
    }
    router.push({ pathname: '/lecture-details', params: { lectureId: lecture.id } });
  };

  const handleActivateSubscription = () => {
    setIsSubscriptionSheetOpen(false);
    router.push('/subscription');
  };

  const benefits = t('courseDetails.subscriptionSheet.benefits');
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
    <>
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
                    {subject.locked ? (
                      <Badge label={t('subjectsPage.card.locked')} variant="neutral" />
                    ) : (
                      hasFreeLecture && <Badge label={t('subjectsPage.card.free')} variant="success" />
                    )}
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
                      <Ionicons name="help-circle-outline" size={16} color={colors.white} />
                      <Text style={styles.heroStatText}>
                        {t('subjectsPage.card.quizzes', { count: quizzes.length })}
                      </Text>
                    </Row>
                  </Row>
                </LinearGradient>
              </View>
            </FadeSlideIn>
          )}

          <FadeSlideIn delay={80} style={styles.sectionGap}>
            <SectionHeader title={t('home.continueLearning.title')} />
            {continueLecture ? (
              <Card onPress={() => handleLecturePress(continueLecture)}>
                <Row style={styles.continueRow}>
                  <View style={[styles.continueThumb, { backgroundColor: `${subject?.color ?? colors.primary}22` }]}>
                    <Ionicons
                      name={continueLecture.type === 'video' ? 'play-circle-outline' : 'document-text-outline'}
                      size={30}
                      color={subject?.color ?? colors.primary}
                    />
                  </View>
                  <View style={styles.continueInfo}>
                    <Text style={styles.continueSubjectName}>{subject?.name}</Text>
                    <Text style={styles.continueLectureTitle} numberOfLines={1}>
                      {continueLecture.title}
                    </Text>
                    <Text style={styles.continueDuration}>
                      {t('courseDetails.lecture.minutes', { count: continueLecture.durationMinutes })}
                    </Text>
                    <ProgressBar progress={continueLecture.progress} height={6} />
                  </View>
                </Row>
                <Button
                  title={t('home.continueLearning.continue')}
                  onPress={() => handleLecturePress(continueLecture)}
                />
              </Card>
            ) : (
              <EmptyState icon="checkmark-done-circle-outline" title={t('home.continueLearning.allCaughtUp')} />
            )}
          </FadeSlideIn>

          <FadeSlideIn delay={130} style={styles.sectionGap}>
            <SectionHeader title={t('courseDetails.lecturesSection.title')} />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersRow}
            >
              {FILTERS.map((filter) => (
                <Chip
                  key={filter}
                  label={t(
                    filter === 'all'
                      ? 'courseDetails.filters.all'
                      : filter === 'free'
                      ? 'subjectsPage.card.free'
                      : filter === 'completed'
                      ? 'subjectsPage.stats.completed'
                      : 'subjectsPage.card.locked'
                  )}
                  selected={activeFilter === filter}
                  onPress={() => setActiveFilter(filter)}
                  style={styles.filterChip}
                />
              ))}
            </ScrollView>

            {filteredLectures.length === 0 ? (
              <EmptyState icon="file-tray-outline" title={t('courseDetails.lecturesSection.empty')} />
            ) : (
              <View style={styles.lectureList}>
                {filteredLectures.map((lecture) => {
                  const originalIndex = lectures.findIndex((item) => item.id === lecture.id);
                  return (
                    <LectureCard
                      key={lecture.id}
                      lecture={lecture}
                      index={originalIndex}
                      isLocked={isLectureLocked(lecture)}
                      teacher={teacher}
                      onPress={() => handleLecturePress(lecture)}
                    />
                  );
                })}
              </View>
            )}
          </FadeSlideIn>

          <FadeSlideIn delay={180} style={styles.sectionGap}>
            <SectionHeader title={t('courseDetails.quizzesSection.title')} />
            {quizzes.length === 0 ? (
              <EmptyState icon="help-circle-outline" title={t('courseDetails.quizzesSection.empty')} />
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
                {quizzes.map((quiz) => (
                  <QuizPreviewCard key={quiz.id} quiz={quiz} />
                ))}
              </ScrollView>
            )}
          </FadeSlideIn>

          <FadeSlideIn delay={220} style={styles.sectionGap}>
            <SectionHeader title={t('courseDetails.attachmentsSection.title')} />
            {attachments.length === 0 ? (
              <EmptyState icon="folder-open-outline" title={t('courseDetails.attachmentsSection.empty')} />
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
                {attachments.map((attachment) => (
                  <AttachmentCard key={attachment.id} attachment={attachment} />
                ))}
              </ScrollView>
            )}
          </FadeSlideIn>

          {teacher && (
            <FadeSlideIn delay={260} style={styles.sectionGapLast}>
              <SectionHeader title={t('courseDetails.teacherSection.title')} />
              <Card>
                <Row style={styles.teacherRow}>
                  <Avatar name={teacher.name} size={56} />
                  <View style={styles.teacherInfo}>
                    <Text style={styles.teacherName}>{teacher.name}</Text>
                    <Text style={styles.teacherSpecialty}>{teacher.specialty}</Text>
                    <Text style={styles.teacherLectures}>
                      {t('home.subjects.lecturesCount', { count: teacher.lecturesCount })}
                    </Text>
                  </View>
                </Row>
              </Card>
            </FadeSlideIn>
          )}
        </View>
      </Screen>

      <BottomSheet visible={isSubscriptionSheetOpen} onClose={() => setIsSubscriptionSheetOpen(false)}>
        <Text style={styles.sheetTitle}>{t('courseDetails.subscriptionSheet.title')}</Text>
        <Text style={styles.sheetDescription}>{t('courseDetails.subscriptionSheet.description')}</Text>

        <View style={styles.benefitsList}>
          {(Array.isArray(benefits) ? benefits : []).map((benefit, index) => (
            <Row key={index} style={styles.benefitRow}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={styles.benefitText}>{benefit}</Text>
            </Row>
          ))}
        </View>

        <Button
          title={t('courseDetails.subscriptionSheet.activate')}
          onPress={handleActivateSubscription}
          style={styles.sheetButton}
        />
        <Button
          title={t('courseDetails.subscriptionSheet.cancel')}
          variant="ghost"
          onPress={() => setIsSubscriptionSheetOpen(false)}
        />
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
  continueDuration: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },

  filtersRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  filterChip: {},

  lectureList: {
    gap: spacing.sm,
  },
  lectureCard: {},
  lectureCardLocked: {
    opacity: 0.75,
  },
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
  lectureTitleRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  lectureTitle: {
    flex: 1,
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  lectureDescription: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: 2,
  },
  lectureProgress: {
    marginTop: spacing.sm,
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
  lectureBadges: {
    alignItems: 'center',
    gap: spacing.xxs,
  },
  lectureBadge: {},
  lectureTeacherRow: {
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  lectureTeacherName: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },

  horizontalList: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingRight: spacing.xs,
  },

  quizCard: {
    width: 200,
    gap: 2,
  },
  quizTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
    marginBottom: spacing.xs,
    minHeight: typography.lineHeight.sm * 2,
  },
  quizMetaText: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },
  quizBadge: {
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },

  attachmentCard: {
    width: 160,
  },
  attachmentIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  attachmentTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
    minHeight: typography.lineHeight.sm * 2,
  },
  attachmentSize: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: spacing.xxs,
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
  teacherLectures: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: 2,
  },

  sheetTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  sheetDescription: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  benefitsList: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  benefitRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  benefitText: {
    flex: 1,
    fontSize: typography.size.sm,
    color: colors.text,
  },
  sheetButton: {
    marginBottom: spacing.sm,
  },
});
