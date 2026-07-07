import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import EmptyState from '../components/layout/EmptyState';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import VideoPlayer from '../components/ui/VideoPlayer';
import { useLanguage } from '../hooks/useLanguage';
import useProgressStore from '../store/progressStore';
import courseService from '../services/courseService';
import { colors, radius, spacing, typography } from '../theme';

const SPEEDS = [0.5, 1, 1.25, 1.5, 2];
const QUALITIES = ['480p', '720p', '1080p'];

export default function LectureDetailsScreen() {
  const { t } = useLanguage();
  const { lectureId } = useLocalSearchParams();

  const markLectureCompleted = useProgressStore((state) => state.markLectureCompleted);
  const isLectureCompletedInStore = useProgressStore((state) =>
    lectureId ? state.completedLectureIds.includes(lectureId) : false
  );

  const [isLoading, setIsLoading] = useState(true);
  const [lecture, setLecture] = useState(null);
  const [subject, setSubject] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSeconds, setCurrentSeconds] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(1);
  const [qualityIndex, setQualityIndex] = useState(1);

  useEffect(() => {
    let isMounted = true;

    async function loadLecture() {
      setIsLoading(true);
      const lectureResult = await courseService.getLectureById(lectureId);

      if (!lectureResult) {
        if (isMounted) {
          setLecture(null);
          setSubject(null);
          setIsLoading(false);
        }
        return;
      }

      const subjectResult = await courseService.getSubjectById(lectureResult.subjectId);

      if (!isMounted) return;

      setLecture(lectureResult);
      setSubject(subjectResult);
      setCurrentSeconds((lectureResult.progress ?? 0) * lectureResult.durationMinutes * 60);
      setIsPlaying(false);
      setIsLoading(false);
    }

    loadLecture();

    return () => {
      isMounted = false;
    };
  }, [lectureId]);

  const durationSeconds = (lecture?.durationMinutes ?? 0) * 60;

  useEffect(() => {
    if (!isPlaying) return undefined;

    const interval = setInterval(() => {
      setCurrentSeconds((prev) => {
        const next = prev + 1;
        if (next >= durationSeconds) {
          setIsPlaying(false);
          return durationSeconds;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, durationSeconds]);

  const isCompleted = isLectureCompletedInStore || Boolean(lecture?.completed);

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={200} style={{ marginBottom: spacing.lg }} />
          <Skeleton height={220} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={120} radius={radius.xl} />
        </View>
      </Screen>
    );
  }

  if (!lecture) {
    return (
      <Screen>
        <Header showBack />
        <EmptyState icon="alert-circle-outline" title={t('courseDetails.lecturesSection.empty')} />
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={lecture.title} showBack />

        <FadeSlideIn delay={20} style={styles.sectionGap}>
          <VideoPlayer
            subjectIcon={subject?.icon}
            thumbnailColor={subject?.color}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((prev) => !prev)}
            currentSeconds={currentSeconds}
            durationSeconds={durationSeconds}
            onSeek={setCurrentSeconds}
            speed={SPEEDS[speedIndex]}
            onCycleSpeed={() => setSpeedIndex((index) => (index + 1) % SPEEDS.length)}
            quality={QUALITIES[qualityIndex]}
            onCycleQuality={() => setQualityIndex((index) => (index + 1) % QUALITIES.length)}
            onPipPress={() => {}}
            onLockOrientationPress={() => {}}
          />
        </FadeSlideIn>

        <FadeSlideIn delay={60}>
          <Card>
            <Text style={styles.lectureTitle}>{lecture.title}</Text>
            <Row style={styles.metaRow}>
              <Ionicons name="time-outline" size={16} color={colors.subtitle} />
              <Text style={styles.metaText}>
                {t('courseDetails.lecture.minutes', { count: lecture.durationMinutes })}
              </Text>
            </Row>
            <Button
              title={t(isCompleted ? 'lectureDetails.completion.completed' : 'lectureDetails.completion.markCompleted')}
              variant={isCompleted ? 'outline' : 'primary'}
              disabled={isCompleted}
              icon={
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color={isCompleted ? colors.primary : colors.white}
                />
              }
              onPress={() => markLectureCompleted(lecture.id)}
              style={styles.completeButton}
            />
          </Card>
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
  lectureTitle: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  metaRow: {
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  metaText: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
  },
  completeButton: {
    marginTop: spacing.xs,
  },
});
