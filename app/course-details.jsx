import { useMemo } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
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
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import { useLanguage } from '../hooks/useLanguage';
import useCourseDetails from '../hooks/useCourseDetails';
import { colors, radius, spacing, typography } from '../theme';

// Every bilingual field on this backend is { ar, en }.
function pickText(field, language) {
  if (!field) return '';
  if (typeof field === 'string') return field;
  return field[language] || field.en || field.ar || '';
}

function LectureCard({ lecture, index, language, t, onPress }) {
  const isLocked = !lecture.isFree;

  return (
    <Card onPress={isLocked ? undefined : onPress} style={styles.lectureCard}>
      <Row style={styles.lectureTopRow}>
        <View style={styles.lectureNumber}>
          {isLocked ? (
            <Ionicons name="lock-closed" size={14} color={colors.primary} />
          ) : (
            <Text style={styles.lectureNumberText}>{index + 1}</Text>
          )}
        </View>
        <View style={styles.lectureInfo}>
          <Text style={styles.lectureTitle} numberOfLines={2}>
            {pickText(lecture.title, language)}
          </Text>
          {!!lecture.estimatedDuration && (
            <Row style={styles.lectureMetaLeft}>
              <Ionicons name="time-outline" size={14} color={colors.subtitle} />
              <Text style={styles.lectureMetaText}>
                {t('courseDetails.lecture.minutes', { count: lecture.estimatedDuration })}
              </Text>
            </Row>
          )}
        </View>
      </Row>

      <Row style={styles.lectureMetaRow}>
        <Badge
          label={isLocked ? t('courseDetails.lecture.locked') : t('home.freeLectures.free')}
          variant={isLocked ? 'neutral' : 'success'}
        />
        {!isLocked && (
          <Button title={t('home.freeLectures.watch')} size="sm" fullWidth={false} onPress={onPress} />
        )}
      </Row>
    </Card>
  );
}

export default function CourseDetailsScreen() {
  const { t, language } = useLanguage();
  const { subjectId } = useLocalSearchParams();
  const { subject, lectures, lectureCount, doctorName, isInitialLoading, refresh } =
    useCourseDetails(subjectId);

  const attachments = useMemo(() => {
    const items = [];
    lectures.data.forEach((lecture) => {
      const lectureTitle = pickText(lecture.title, language);
      if (lecture.pdf?.url) {
        items.push({
          key: `${lecture._id}-pdf`,
          url: lecture.pdf.url,
          name: lecture.pdf.originalName || lectureTitle,
          lectureTitle,
        });
      }
      (lecture.attachments ?? []).forEach((attachment, index) => {
        if (!attachment?.url) return;
        items.push({
          key: `${lecture._id}-attachment-${index}`,
          url: attachment.url,
          name: attachment.originalName || lectureTitle,
          lectureTitle,
        });
      });
    });
    return items;
  }, [lectures.data, language]);

  const handleLecturePress = (lecture) => {
    router.push({ pathname: '/lecture-details', params: { lectureId: lecture._id } });
  };

  if (isInitialLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={180} style={{ marginBottom: spacing.lg }} />
          <Skeleton height={140} radius={radius.xxl} style={styles.sectionGap} />
          <Skeleton height={110} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={140} radius={radius.xl} style={styles.sectionGap} />
        </View>
      </Screen>
    );
  }

  if (subject.error || !subject.data) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Header showBack />
          <EmptyState
            icon="alert-circle-outline"
            title={t('common.loadFailed')}
            actionLabel={t('common.retry')}
            onActionPress={refresh}
          />
        </View>
      </Screen>
    );
  }

  const subjectName = pickText(subject.data.name, language);
  const subjectDescription = pickText(subject.data.description, language);

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={subjectName} showBack />

        <FadeSlideIn delay={30} style={styles.sectionGap}>
          <Card>
            <Row style={styles.subjectHeaderRow}>
              <View style={styles.subjectIcon}>
                <Ionicons name="book-outline" size={28} color={colors.primary} />
              </View>
              <View style={styles.subjectHeaderInfo}>
                <Text style={styles.subjectName}>{subjectName}</Text>
                <Text style={styles.subjectLectures}>
                  {t('home.subjects.lecturesCount', { count: lectureCount })}
                </Text>
              </View>
            </Row>
            {!!subjectDescription && (
              <Text style={styles.subjectDescription}>{subjectDescription}</Text>
            )}
          </Card>
        </FadeSlideIn>

        {doctorName && (
          <FadeSlideIn delay={80} style={styles.sectionGap}>
            <SectionHeader title={t('courseDetails.teacherSection.title')} />
            <Card>
              <Row style={styles.teacherRow}>
                <Avatar name={pickText(doctorName, language)} size={56} />
                <View style={styles.teacherInfo}>
                  <Text style={styles.teacherName}>{pickText(doctorName, language)}</Text>
                </View>
              </Row>
            </Card>
          </FadeSlideIn>
        )}

        <FadeSlideIn delay={130} style={styles.sectionGap}>
          <SectionHeader title={t('courseDetails.lecturesSection.title')} />
          {lectures.error ? (
            <EmptyState
              icon="alert-circle-outline"
              title={t('common.loadFailed')}
              actionLabel={t('common.retry')}
              onActionPress={refresh}
            />
          ) : lectures.data.length === 0 ? (
            <EmptyState icon="file-tray-outline" title={t('courseDetails.lecturesSection.empty')} />
          ) : (
            <View style={styles.lectureList}>
              {lectures.data.map((lecture, index) => (
                <LectureCard
                  key={lecture._id}
                  lecture={lecture}
                  index={index}
                  language={language}
                  t={t}
                  onPress={() => handleLecturePress(lecture)}
                />
              ))}
            </View>
          )}
        </FadeSlideIn>

        {attachments.length > 0 && (
          <FadeSlideIn delay={180} style={styles.sectionGapLast}>
            <SectionHeader title={t('courseDetails.attachmentsSection.title')} />
            <View style={styles.lectureList}>
              {attachments.map((item) => (
                <Card
                  key={item.key}
                  onPress={() => Linking.openURL(item.url)}
                  style={styles.attachmentCard}
                >
                  <Row style={styles.attachmentRow}>
                    <View style={styles.attachmentIcon}>
                      <Ionicons name="document-text-outline" size={20} color={colors.primary} />
                    </View>
                    <View style={styles.attachmentInfo}>
                      <Text style={styles.attachmentName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.attachmentLecture} numberOfLines={1}>
                        {item.lectureTitle}
                      </Text>
                    </View>
                    <Ionicons name="download-outline" size={18} color={colors.subtitle} />
                  </Row>
                </Card>
              ))}
            </View>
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
  subjectHeaderRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  subjectIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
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
  subjectDescription: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
    marginTop: spacing.md,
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
    marginTop: 2,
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

  attachmentCard: {
    paddingVertical: spacing.sm,
  },
  attachmentRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  attachmentIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  attachmentInfo: {
    flex: 1,
  },
  attachmentName: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
  attachmentLecture: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: 2,
  },
});
