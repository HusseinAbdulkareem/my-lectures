import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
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
import { colors, radius, spacing, typography } from '../theme';

function LectureCard({ lecture, index, onPress }) {
  const { t } = useLanguage();
  const statusLabel = lecture.completed
    ? t('subjectsPage.stats.completed')
    : lecture.progress > 0
    ? t('courseDetails.lecture.status.inProgress')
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

  const handleLecturePress = (lecture) => {
    router.push({ pathname: '/lecture-details', params: { lectureId: lecture.id } });
  };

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
        <Header title={subject?.name} showBack />

          {subject && (
            <FadeSlideIn delay={30} style={styles.sectionGap}>
              <Card>
                <Row style={styles.subjectHeaderRow}>
                  <View style={[styles.subjectIcon, { backgroundColor: `${subject.color}22` }]}>
                    <Ionicons name={subject.icon} size={28} color={subject.color} />
                  </View>
                  <View style={styles.subjectHeaderInfo}>
                    <Text style={styles.subjectName}>{subject.name}</Text>
                    <Text style={styles.subjectLectures}>
                      {t('home.subjects.lecturesCount', { count: subject.lecturesCount })}
                    </Text>
                  </View>
                </Row>
                <Row style={styles.subjectProgressRow}>
                  <Text style={styles.subjectProgressLabel}>{t('common.progress')}</Text>
                  <Text style={styles.subjectProgressValue}>{Math.round(subject.progress * 100)}%</Text>
                </Row>
                <ProgressBar progress={subject.progress} height={8} />
              </Card>
            </FadeSlideIn>
          )}

          {teacher && (
            <FadeSlideIn delay={80} style={styles.sectionGap}>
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

          <FadeSlideIn delay={130} style={styles.sectionGapLast}>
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
  subjectHeaderRow: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  subjectIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectHeaderInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  subjectLectures: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: spacing.xxs,
  },
  subjectProgressRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  subjectProgressLabel: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
  },
  subjectProgressValue: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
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
