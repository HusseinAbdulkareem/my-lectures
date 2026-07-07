import { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import SectionHeader from '../components/layout/SectionHeader';
import EmptyState from '../components/layout/EmptyState';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Text from '../components/ui/Text';
import Avatar from '../components/ui/Avatar';
import ProgressBar from '../components/ui/ProgressBar';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import BottomSheet from '../components/ui/BottomSheet';
import IconButton from '../components/ui/IconButton';
import VideoPlayer, { formatTime } from '../components/ui/VideoPlayer';
import MiniPlayer from '../components/ui/MiniPlayer';
import { useLanguage } from '../hooks/useLanguage';
import useAuthStore from '../store/authStore';
import useProgressStore from '../store/progressStore';
import courseService from '../services/courseService';
import teacherService from '../services/teacherService';
import attachmentService from '../services/attachmentService';
import commentService from '../services/commentService';
import { formatShortDate, formatTimeAgo } from '../utils/dateUtils';
import { colors, radius, spacing, typography } from '../theme';

const SPEEDS = [0.5, 1, 1.25, 1.5, 2];
const QUALITIES = ['480p', '720p', '1080p'];
const EMPTY_LECTURE_ITEMS = [];

function ResourceCard({ attachment }) {
  return (
    <Card onPress={() => {}} style={styles.resourceCard}>
      <Row style={styles.resourceRow}>
        <View style={styles.resourceIcon}>
          <Ionicons
            name={attachment.type === 'pdf' ? 'document-text-outline' : 'document-outline'}
            size={20}
            color={colors.primary}
          />
        </View>
        <View style={styles.resourceInfo}>
          <Text style={styles.resourceTitle} numberOfLines={1}>
            {attachment.title}
          </Text>
          <Text style={styles.resourceSize}>{attachment.sizeLabel}</Text>
        </View>
        <Ionicons name="download-outline" size={18} color={colors.subtitle} />
      </Row>
    </Card>
  );
}

function RelatedLectureCard({ lecture, onPress }) {
  const { t } = useLanguage();
  return (
    <Card onPress={onPress} style={styles.relatedCard}>
      <View style={styles.relatedIcon}>
        <Ionicons
          name={lecture.type === 'video' ? 'play-circle-outline' : 'document-text-outline'}
          size={24}
          color={colors.primary}
        />
      </View>
      <Text style={styles.relatedTitle} numberOfLines={2}>
        {lecture.title}
      </Text>
      <Text style={styles.relatedMeta}>{t('courseDetails.lecture.minutes', { count: lecture.durationMinutes })}</Text>
    </Card>
  );
}

function NoteItem({ note, language }) {
  return (
    <Card style={styles.noteCard}>
      <Text style={styles.noteText}>{note.text}</Text>
      <Text style={styles.noteMeta}>{formatTimeAgo(note.createdAt, language)}</Text>
    </Card>
  );
}

function BookmarkItem({ bookmark, language }) {
  return (
    <Row style={styles.bookmarkRow}>
      <Row style={styles.bookmarkLeft}>
        <Ionicons name="bookmark" size={16} color={colors.primary} />
        <Text style={styles.bookmarkLabel}>{bookmark.label}</Text>
      </Row>
      <Text style={styles.bookmarkMeta}>{formatTimeAgo(bookmark.createdAt, language)}</Text>
    </Row>
  );
}

function CommentItem({ comment, language, isLiked, onToggleLike }) {
  const { t } = useLanguage();
  const likeCount = comment.likes + (isLiked ? 1 : 0);

  return (
    <View style={styles.commentItem}>
      <Row style={styles.commentRow}>
        <Avatar name={comment.studentName} size={36} />
        <View style={styles.commentBody}>
          <Text style={styles.commentAuthor}>{comment.studentName}</Text>
          <Text style={styles.commentText}>{comment.text}</Text>
          <Row style={styles.commentFooter}>
            <Text style={styles.commentTime}>{formatTimeAgo(comment.createdAt, language)}</Text>
            <Pressable onPress={onToggleLike} hitSlop={8}>
              <Row style={styles.commentAction}>
                <Ionicons
                  name={isLiked ? 'heart' : 'heart-outline'}
                  size={14}
                  color={isLiked ? colors.danger : colors.subtitle}
                />
                <Text style={styles.commentActionText}>{likeCount}</Text>
              </Row>
            </Pressable>
            <Pressable onPress={() => {}} hitSlop={8}>
              <Text style={styles.commentActionText}>{t('lectureDetails.comments.reply')}</Text>
            </Pressable>
          </Row>
        </View>
      </Row>
    </View>
  );
}

export default function LectureDetailsScreen() {
  const { t, language, mirrorIcon } = useLanguage();
  const insets = useSafeAreaInsets();
  const { lectureId } = useLocalSearchParams();

  const user = useAuthStore((state) => state.user);
  const markLectureCompleted = useProgressStore((state) => state.markLectureCompleted);
  const isLectureCompletedInStore = useProgressStore((state) =>
    lectureId ? state.completedLectureIds.includes(lectureId) : false
  );
  const notesByLecture = useProgressStore((state) => state.notesByLecture);
  const bookmarksByLecture = useProgressStore((state) => state.bookmarksByLecture);
  const myCommentsByLecture = useProgressStore((state) => state.myCommentsByLecture);
  const notes = lectureId ? notesByLecture[lectureId] ?? EMPTY_LECTURE_ITEMS : EMPTY_LECTURE_ITEMS;
  const bookmarks = lectureId ? bookmarksByLecture[lectureId] ?? EMPTY_LECTURE_ITEMS : EMPTY_LECTURE_ITEMS;
  const myComments = lectureId ? myCommentsByLecture[lectureId] ?? EMPTY_LECTURE_ITEMS : EMPTY_LECTURE_ITEMS;
  const addNote = useProgressStore((state) => state.addNote);
  const addBookmark = useProgressStore((state) => state.addBookmark);
  const addComment = useProgressStore((state) => state.addComment);

  const [isLoading, setIsLoading] = useState(true);
  const [lecture, setLecture] = useState(null);
  const [subject, setSubject] = useState(null);
  const [subjectLectures, setSubjectLectures] = useState([]);
  const [teacher, setTeacher] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [mockComments, setMockComments] = useState([]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSeconds, setCurrentSeconds] = useState(0);
  const [speedIndex, setSpeedIndex] = useState(1);
  const [qualityIndex, setQualityIndex] = useState(1);

  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [commentText, setCommentText] = useState('');
  const [likedCommentIds, setLikedCommentIds] = useState(new Set());

  const [showMiniPlayer, setShowMiniPlayer] = useState(false);
  const heroBottomRef = useRef(0);

  useEffect(() => {
    let isMounted = true;

    async function loadLecture() {
      setIsLoading(true);
      const lectureResult = await courseService.getLectureById(lectureId);

      if (!lectureResult) {
        if (isMounted) setIsLoading(false);
        return;
      }

      const [subjectResult, subjectLecturesResult, commentsResult, attachmentsResult] = await Promise.all([
        courseService.getSubjectById(lectureResult.subjectId),
        courseService.getLecturesBySubject(lectureResult.subjectId),
        commentService.getCommentsByLecture(lectureResult.id),
        attachmentService.getAttachmentsBySubject(lectureResult.subjectId),
      ]);
      const teacherResult = subjectResult ? await teacherService.getTeacherById(subjectResult.teacherId) : null;

      if (!isMounted) return;

      setLecture(lectureResult);
      setSubject(subjectResult);
      setSubjectLectures(subjectLecturesResult);
      setMockComments(commentsResult);
      setAttachments(attachmentsResult);
      setTeacher(teacherResult);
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
  const progressRatio = durationSeconds > 0 ? currentSeconds / durationSeconds : 0;
  const remainingSeconds = Math.max(0, durationSeconds - currentSeconds);

  const currentIndex = subjectLectures.findIndex((item) => item.id === lecture?.id);
  const previousLecture = currentIndex > 0 ? subjectLectures[currentIndex - 1] : null;
  const nextLecture =
    currentIndex >= 0 && currentIndex < subjectLectures.length - 1 ? subjectLectures[currentIndex + 1] : null;

  const relatedLectures = useMemo(
    () => subjectLectures.filter((item) => item.id !== lecture?.id),
    [subjectLectures, lecture]
  );

  const continueLecture = useMemo(
    () => subjectLectures.find((item) => !item.completed && item.id !== lecture?.id),
    [subjectLectures, lecture]
  );

  const allComments = useMemo(() => {
    const mine = myComments.map((comment) => ({
      ...comment,
      studentName: user?.name ?? t('home.guest'),
    }));
    return [...mockComments, ...mine].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [mockComments, myComments, user, t]);

  const navigateToLecture = (targetLecture) => {
    if (!targetLecture) return;
    router.replace({ pathname: '/lecture-details', params: { lectureId: targetLecture.id } });
  };

  const handleHeroLayout = (event) => {
    heroBottomRef.current = event.nativeEvent.layout.y + event.nativeEvent.layout.height;
  };

  const handleScroll = (event) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    setShowMiniPlayer(offsetY > heroBottomRef.current);
  };

  const handleSaveNote = () => {
    if (!noteText.trim()) return;
    addNote(lecture.id, noteText.trim());
    setNoteText('');
    setIsAddingNote(false);
  };

  const handleAddBookmark = () => {
    addBookmark(lecture.id, formatTime(currentSeconds));
  };

  const handlePostComment = () => {
    if (!commentText.trim()) return;
    addComment(lecture.id, commentText.trim());
    setCommentText('');
    Keyboard.dismiss();
  };

  const toggleCommentLike = (commentId) => {
    setLikedCommentIds((prev) => {
      const next = new Set(prev);
      if (next.has(commentId)) {
        next.delete(commentId);
      } else {
        next.add(commentId);
      }
      return next;
    });
  };

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={200} style={{ marginBottom: spacing.lg }} />
          <Skeleton height={220} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={140} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={100} radius={radius.xl} style={styles.sectionGap} />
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
    <View style={styles.root}>
      <Screen scroll contentContainerStyle={styles.scrollContent} onScroll={handleScroll}>
        <View style={styles.content}>
          <Header
            title={lecture.title}
            showBack
            right={
              <IconButton
                icon="ellipsis-horizontal"
                size="sm"
                onPress={() => setIsMoreSheetOpen(true)}
                accessibilityLabel={t('lectureDetails.more')}
              />
            }
          />

          <View onLayout={handleHeroLayout} style={styles.sectionGap}>
            <FadeSlideIn delay={20}>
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
          </View>

          <FadeSlideIn delay={60} style={styles.sectionGap}>
            <Card>
              <Text style={styles.infoTitle}>{lecture.title}</Text>

              <Row style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('lectureDetails.info.subject')}</Text>
                <Text style={styles.infoValue}>{subject?.name}</Text>
              </Row>
              {teacher && (
                <Row style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{t('lectureDetails.info.teacher')}</Text>
                  <Text style={styles.infoValue}>{teacher.name}</Text>
                </Row>
              )}
              <Row style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('lectureDetails.info.duration')}</Text>
                <Text style={styles.infoValue}>
                  {t('courseDetails.lecture.minutes', { count: lecture.durationMinutes })}
                </Text>
              </Row>
              <Row style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('lectureDetails.info.lastUpdated')}</Text>
                <Text style={styles.infoValue}>{formatShortDate(lecture.updatedAt, language)}</Text>
              </Row>

              <Text style={styles.infoDescriptionLabel}>{t('lectureDetails.info.description')}</Text>
              <Text style={styles.infoDescription}>{lecture.description}</Text>
            </Card>
          </FadeSlideIn>

          <FadeSlideIn delay={100} style={styles.sectionGap}>
            <SectionHeader title={t('lectureDetails.progressSection.title')} />
            <Card>
              <ProgressBar progress={progressRatio} height={8} style={{ marginBottom: spacing.sm }} />
              <Row style={styles.progressStatsRow}>
                <View>
                  <Text style={styles.progressStatValue}>{formatTime(currentSeconds)}</Text>
                  <Text style={styles.progressStatLabel}>{t('lectureDetails.progressSection.currentProgress')}</Text>
                </View>
                <View>
                  <Text style={styles.progressStatValue}>{formatTime(remainingSeconds)}</Text>
                  <Text style={styles.progressStatLabel}>{t('lectureDetails.progressSection.remaining')}</Text>
                </View>
                <View>
                  <Text style={styles.progressStatValue}>{Math.round(progressRatio * 100)}%</Text>
                  <Text style={styles.progressStatLabel}>{t('lectureDetails.progressSection.completed')}</Text>
                </View>
              </Row>
            </Card>
          </FadeSlideIn>

          <FadeSlideIn delay={140} style={styles.sectionGap}>
            <SectionHeader title={t('lectureDetails.resources.title')} />
            {attachments.length === 0 ? (
              <EmptyState icon="folder-open-outline" title={t('lectureDetails.resources.empty')} />
            ) : (
              <View style={styles.resourceList}>
                {attachments.map((attachment) => (
                  <ResourceCard key={attachment.id} attachment={attachment} />
                ))}
              </View>
            )}
          </FadeSlideIn>

          <FadeSlideIn delay={180} style={styles.sectionGap}>
            <Row style={styles.navRow}>
              <Card
                onPress={() => navigateToLecture(previousLecture)}
                style={styles.navCard}
                elevated={false}
              >
                <Row style={styles.navCardRow}>
                  <Ionicons name={mirrorIcon('chevron-back', 'chevron-forward')} size={18} color={colors.primary} />
                  <View style={styles.navTextWrap}>
                    <Text style={styles.navLabel}>{t('lectureDetails.navigation.previous')}</Text>
                    <Text style={styles.navTitle} numberOfLines={1}>
                      {previousLecture?.title ?? t('lectureDetails.navigation.none')}
                    </Text>
                  </View>
                </Row>
              </Card>

              <Card onPress={() => navigateToLecture(nextLecture)} style={styles.navCard} elevated={false}>
                <Row style={styles.navCardRow}>
                  <View style={styles.navTextWrap}>
                    <Text style={styles.navLabel}>{t('lectureDetails.navigation.next')}</Text>
                    <Text style={styles.navTitle} numberOfLines={1}>
                      {nextLecture?.title ?? t('lectureDetails.navigation.none')}
                    </Text>
                  </View>
                  <Ionicons name={mirrorIcon('chevron-forward', 'chevron-back')} size={18} color={colors.primary} />
                </Row>
              </Card>
            </Row>
          </FadeSlideIn>

          <FadeSlideIn delay={220} style={styles.sectionGap}>
            <SectionHeader
              title={t('lectureDetails.notes.title')}
              actionLabel={isAddingNote ? undefined : t('lectureDetails.notes.addNote')}
              onActionPress={() => setIsAddingNote(true)}
            />

            {isAddingNote && (
              <Card style={{ marginBottom: spacing.sm }}>
                <Input
                  placeholder={t('lectureDetails.notes.placeholder')}
                  value={noteText}
                  onChangeText={setNoteText}
                  multiline
                  numberOfLines={3}
                  style={styles.noteInput}
                />
                <Row style={styles.noteActionsRow}>
                  <Button
                    title={t('lectureDetails.notes.cancel')}
                    variant="ghost"
                    size="sm"
                    fullWidth={false}
                    onPress={() => {
                      setIsAddingNote(false);
                      setNoteText('');
                    }}
                  />
                  <Button title={t('lectureDetails.notes.save')} size="sm" fullWidth={false} onPress={handleSaveNote} />
                </Row>
              </Card>
            )}

            {notes.length === 0 && !isAddingNote ? (
              <EmptyState icon="create-outline" title={t('lectureDetails.notes.empty')} />
            ) : (
              <View style={styles.noteList}>
                {notes.map((note) => (
                  <NoteItem key={note.id} note={note} language={language} />
                ))}
              </View>
            )}
          </FadeSlideIn>

          <FadeSlideIn delay={260} style={styles.sectionGap}>
            <SectionHeader title={t('lectureDetails.bookmarks.title')} />
            <Button
              title={t('lectureDetails.bookmarks.addBookmark')}
              variant="outline"
              size="sm"
              fullWidth={false}
              onPress={handleAddBookmark}
              icon={<Ionicons name="bookmark-outline" size={16} color={colors.primary} />}
              style={{ marginBottom: spacing.sm }}
            />
            {bookmarks.length === 0 ? (
              <EmptyState icon="bookmark-outline" title={t('lectureDetails.bookmarks.empty')} />
            ) : (
              <View style={styles.bookmarkList}>
                {bookmarks.map((bookmark) => (
                  <BookmarkItem key={bookmark.id} bookmark={bookmark} language={language} />
                ))}
              </View>
            )}
          </FadeSlideIn>

          <FadeSlideIn delay={300} style={styles.sectionGap}>
            <SectionHeader title={t('lectureDetails.comments.title')} />
            <Card style={{ marginBottom: spacing.sm }}>
              <Input
                placeholder={t('lectureDetails.comments.placeholder')}
                value={commentText}
                onChangeText={setCommentText}
                multiline
                numberOfLines={2}
                style={styles.noteInput}
              />
              <Button
                title={t('lectureDetails.comments.post')}
                size="sm"
                fullWidth={false}
                onPress={handlePostComment}
                style={styles.postButton}
              />
            </Card>

            {allComments.length === 0 ? (
              <EmptyState icon="chatbubble-outline" title={t('lectureDetails.comments.empty')} />
            ) : (
              <View style={styles.commentList}>
                {allComments.map((comment) => (
                  <CommentItem
                    key={comment.id}
                    comment={comment}
                    language={language}
                    isLiked={likedCommentIds.has(comment.id)}
                    onToggleLike={() => toggleCommentLike(comment.id)}
                  />
                ))}
              </View>
            )}
          </FadeSlideIn>

          {relatedLectures.length > 0 && (
            <FadeSlideIn delay={340} style={styles.sectionGap}>
              <SectionHeader title={t('lectureDetails.related.title')} />
              <Row style={styles.horizontalList}>
                {relatedLectures.map((item) => (
                  <RelatedLectureCard key={item.id} lecture={item} onPress={() => navigateToLecture(item)} />
                ))}
              </Row>
            </FadeSlideIn>
          )}

          {continueLecture && (
            <FadeSlideIn delay={380} style={styles.sectionGap}>
              <SectionHeader title={t('home.continueLearning.title')} />
              <Card onPress={() => navigateToLecture(continueLecture)}>
                <Row style={styles.continueRow}>
                  <View style={[styles.continueThumb, { backgroundColor: `${subject?.color ?? colors.primary}22` }]}>
                    <Ionicons
                      name={continueLecture.type === 'video' ? 'play-circle-outline' : 'document-text-outline'}
                      size={26}
                      color={subject?.color ?? colors.primary}
                    />
                  </View>
                  <View style={styles.continueInfo}>
                    <Text style={styles.continueLectureTitle} numberOfLines={1}>
                      {continueLecture.title}
                    </Text>
                    <Text style={styles.continueDuration}>
                      {t('courseDetails.lecture.minutes', { count: continueLecture.durationMinutes })}
                    </Text>
                  </View>
                </Row>
                <Button title={t('home.continueLearning.continue')} onPress={() => navigateToLecture(continueLecture)} />
              </Card>
            </FadeSlideIn>
          )}

          <FadeSlideIn delay={420} style={styles.sectionGapLast}>
            <Button
              title={t(isCompleted ? 'lectureDetails.completion.completed' : 'lectureDetails.completion.markCompleted')}
              variant={isCompleted ? 'outline' : 'primary'}
              disabled={isCompleted}
              icon={<Ionicons name="checkmark-circle-outline" size={18} color={isCompleted ? colors.primary : colors.white} />}
              onPress={() => markLectureCompleted(lecture.id)}
            />
          </FadeSlideIn>
        </View>
      </Screen>

      {showMiniPlayer && (
        <View style={[styles.miniPlayerDock, { top: insets.top + spacing.xs }]} pointerEvents="box-none">
          <MiniPlayer
            title={lecture.title}
            icon={subject?.icon}
            color={subject?.color}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((prev) => !prev)}
            progress={progressRatio}
            onPress={() => setShowMiniPlayer(false)}
            onClose={() => {
              setIsPlaying(false);
              setShowMiniPlayer(false);
            }}
            style={styles.miniPlayerMargin}
          />
        </View>
      )}

      <BottomSheet visible={isMoreSheetOpen} onClose={() => setIsMoreSheetOpen(false)}>
        <Pressable onPress={() => setIsMoreSheetOpen(false)}>
          <Row style={styles.moreOption}>
            <Ionicons name="flag-outline" size={20} color={colors.text} />
            <Text style={styles.moreOptionText}>{t('lectureDetails.moreSheet.report')}</Text>
          </Row>
        </Pressable>
        <Pressable onPress={() => setIsMoreSheetOpen(false)}>
          <Row style={styles.moreOption}>
            <Ionicons name="share-social-outline" size={20} color={colors.text} />
            <Text style={styles.moreOptionText}>{t('lectureDetails.moreSheet.share')}</Text>
          </Row>
        </Pressable>
        <Pressable onPress={() => setIsMoreSheetOpen(false)}>
          <Row style={styles.moreOption}>
            <Ionicons name="cloud-download-outline" size={20} color={colors.text} />
            <Text style={styles.moreOptionText}>{t('lectureDetails.moreSheet.download')}</Text>
          </Row>
        </Pressable>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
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

  miniPlayerDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 10,
  },
  miniPlayerMargin: {
    marginHorizontal: spacing.lg,
  },

  infoTitle: {
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  infoRow: {
    justifyContent: 'space-between',
    paddingVertical: spacing.xxs,
  },
  infoLabel: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
  },
  infoValue: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
  infoDescriptionLabel: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
    marginTop: spacing.sm,
    marginBottom: spacing.xxs,
  },
  infoDescription: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
    lineHeight: typography.lineHeight.sm,
  },

  progressStatsRow: {
    justifyContent: 'space-between',
  },
  progressStatValue: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
  },
  progressStatLabel: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    textAlign: 'center',
    marginTop: 2,
  },

  resourceList: {
    gap: spacing.sm,
  },
  resourceCard: {},
  resourceRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  resourceIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resourceInfo: {
    flex: 1,
  },
  resourceTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
  resourceSize: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: 2,
  },

  navRow: {
    gap: spacing.sm,
  },
  navCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
  },
  navCardRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  navTextWrap: {
    flex: 1,
  },
  navLabel: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },
  navTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
    marginTop: 2,
  },

  noteInput: {
    minHeight: 72,
  },
  noteActionsRow: {
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  noteList: {
    gap: spacing.sm,
  },
  noteCard: {},
  noteText: {
    fontSize: typography.size.sm,
    color: colors.text,
  },
  noteMeta: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: spacing.xs,
  },

  bookmarkList: {
    gap: spacing.sm,
  },
  bookmarkRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bookmarkLeft: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  bookmarkLabel: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
  bookmarkMeta: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },

  postButton: {
    marginTop: spacing.sm,
    alignSelf: 'flex-end',
  },
  commentList: {
    gap: spacing.md,
  },
  commentItem: {},
  commentRow: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  commentBody: {
    flex: 1,
  },
  commentAuthor: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  commentText: {
    fontSize: typography.size.sm,
    color: colors.text,
    marginTop: 2,
  },
  commentFooter: {
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  commentTime: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },
  commentAction: {
    alignItems: 'center',
    gap: spacing.xxs,
  },
  commentActionText: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    fontWeight: typography.weight.semibold,
  },

  horizontalList: {
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  relatedCard: {
    width: 150,
  },
  relatedIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  relatedTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
    minHeight: typography.lineHeight.sm * 2,
  },
  relatedMeta: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: spacing.xxs,
  },

  continueRow: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  continueThumb: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueInfo: {
    flex: 1,
  },
  continueLectureTitle: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  continueDuration: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: 2,
  },

  moreOption: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  moreOptionText: {
    fontSize: typography.size.base,
    color: colors.text,
  },
});
