import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Screen from "../../components/layout/Screen";
import SectionHeader from "../../components/layout/SectionHeader";
import EmptyState from "../../components/layout/EmptyState";
import Row from "../../components/layout/Row";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Avatar from "../../components/ui/Avatar";
import Button from "../../components/ui/Button";
import Text from "../../components/ui/Text";
import ProgressBar from "../../components/ui/ProgressBar";
import FadeSlideIn from "../../components/ui/FadeSlideIn";
import Skeleton from "../../components/ui/Skeleton";
import { useLanguage } from "../../hooks/useLanguage";
import useAuthStore from "../../store/authStore";
import useAppStore from "../../store/appStore";
import useProgressStore from "../../store/progressStore";
import courseService from "../../services/courseService";
import quizService from "../../services/quizService";
import leaderboardService from "../../services/leaderboardService";
import notificationService from "../../services/notificationService";
import { currentUser } from "../../mock/users";
import {
  getDaysRemaining,
  formatShortDate,
  getDayOfYear,
} from "../../utils/dateUtils";
import { colors, radius, shadows, spacing, typography } from "../../theme";

const ANNOUNCEMENT_META = {
  lecture: {
    icon: "play-circle-outline",
    bg: colors.primaryLight,
    color: colors.primary,
  },
  quiz: {
    icon: "help-circle-outline",
    bg: colors.secondaryLight,
    color: colors.secondary,
  },
  subscription: {
    icon: "card-outline",
    bg: colors.successLight,
    color: colors.success,
  },
  announcement: {
    icon: "megaphone-outline",
    bg: colors.warningLight,
    color: colors.warning,
  },
};

function resolveNotificationText(t, notification, field) {
  if (notification[field]) return notification[field];
  const key = notification[`${field}Key`];
  return key ? t(`notificationsPage.mock.${key}`) : "";
}

export default function HomeScreen() {
  const { t, isRTL, language } = useLanguage();
  const user = useAuthStore((state) => state.user);
  const selectedYear = useAppStore((state) => state.selectedYear);
  const initializeNotifications = useProgressStore(
    (state) => state.initializeNotifications,
  );
  const notifications = useProgressStore((state) => state.notifications);
  const readNotificationIds = useProgressStore(
    (state) => state.readNotificationIds,
  );
  const deletedNotificationIds = useProgressStore(
    (state) => state.deletedNotificationIds,
  );

  const displayUser = user ?? currentUser;

  const [isLoading, setIsLoading] = useState(true);
  const [subjects, setSubjects] = useState([]);
  const [lecturesBySubject, setLecturesBySubject] = useState({});
  const [quizzesBySubject, setQuizzesBySubject] = useState({});
  const [leaderboardEntries, setLeaderboardEntries] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      setIsLoading(true);
      const subjectList = await courseService.getSubjects({
        year: selectedYear,
      });
      const [
        lecturesPerSubject,
        quizzesPerSubject,
        leaderboardResult,
        notificationsResult,
      ] = await Promise.all([
        Promise.all(
          subjectList.map((subject) =>
            courseService.getLecturesBySubject(subject.id),
          ),
        ),
        Promise.all(
          subjectList.map((subject) =>
            quizService.getQuizzesBySubject(subject.id),
          ),
        ),
        leaderboardService.getLeaderboard({
          universityId: displayUser.universityId,
        }),
        notificationService.getNotifications(),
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
      setLeaderboardEntries(leaderboardResult);
      initializeNotifications(notificationsResult);
      setIsLoading(false);
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedYear]);

  const allLectures = useMemo(
    () => Object.values(lecturesBySubject).flat(),
    [lecturesBySubject],
  );
  const allQuizzes = useMemo(
    () => Object.values(quizzesBySubject).flat(),
    [quizzesBySubject],
  );

  const totalLectureCount = subjects.reduce(
    (sum, subject) => sum + subject.lecturesCount,
    0,
  );
  const completedLectureCount = subjects.reduce(
    (sum, subject) =>
      sum + Math.round(subject.lecturesCount * subject.progress),
    0,
  );
  const overallProgress = totalLectureCount
    ? completedLectureCount / totalLectureCount
    : 0;

  const totalQuizCount = allQuizzes.length;
  const completedQuizCount = allQuizzes.filter(
    (quiz) => quiz.attempts > 0,
  ).length;

  const continueItem = useMemo(() => {
    for (const subject of subjects) {
      const subjectLectures = lecturesBySubject[subject.id] ?? [];
      const nextLecture = subjectLectures.find((lecture) => !lecture.completed);
      if (nextLecture) return { subject, lecture: nextLecture };
    }
    return null;
  }, [subjects, lecturesBySubject]);

  const freeLectures = useMemo(
    () => allLectures.filter((lecture) => lecture.isFree),
    [allLectures],
  );

  const upcomingQuizzes = useMemo(
    () =>
      allQuizzes
        .filter((quiz) => quiz.scheduledAt && quiz.attempts === 0)
        .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)),
    [allQuizzes],
  );

  const subjectById = useMemo(
    () => Object.fromEntries(subjects.map((subject) => [subject.id, subject])),
    [subjects],
  );

  const topStudent = leaderboardEntries[0];
  const currentUserEntry = leaderboardEntries.find(
    (entry) => entry.userId === displayUser.id,
  );
  const currentRank = currentUserEntry?.rank ?? displayUser.rank;
  const currentXp = currentUserEntry?.points ?? displayUser.points ?? 0;
  const notificationsData = useMemo(
    () =>
      notifications
        .filter(
          (notification) => !deletedNotificationIds.includes(notification.id),
        )
        .map((notification) => ({
          ...notification,
          read:
            notification.read || readNotificationIds.includes(notification.id),
        })),
    [notifications, readNotificationIds, deletedNotificationIds],
  );
  const unreadCount = useMemo(
    () => notificationsData.filter((notification) => !notification.read).length,
    [notificationsData],
  );
  const recentAnnouncements = notificationsData.slice(0, 4);

  const quotes = t("home.motivation.quotes");
  const quote = Array.isArray(quotes)
    ? quotes[getDayOfYear() % quotes.length]
    : quotes;
  const stageTitle = t(`auth.stage.stage${selectedYear}.title`);

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <Row style={styles.appBar}>
          <Skeleton width={48} height={48} radius={24} />
          <View style={styles.appBarSkeletonText}>
            <Skeleton
              width={140}
              height={16}
              style={{ marginBottom: spacing.xxs }}
            />
            <Skeleton width={90} height={20} radius={radius.pill} />
          </View>
        </Row>
        <Skeleton height={140} radius={radius.xxl} style={styles.sectionGap} />
        <Skeleton height={110} radius={radius.xl} style={styles.sectionGap} />
        <Skeleton height={130} radius={radius.xl} style={styles.sectionGap} />
        <Skeleton height={160} radius={radius.xl} style={styles.sectionGap} />
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Row style={styles.appBar}>
          <Row style={styles.appBarLeft}>
            <Avatar
              name={displayUser.name}
              uri={displayUser.avatar}
              size={48}
            />
            <View>
              <Text style={styles.greeting}>
                {t("home.greeting", { name: user?.name ?? t("home.guest") })}
              </Text>
              <Badge
                label={stageTitle}
                variant="primary"
                style={styles.stageBadge}
              />
            </View>
          </Row>

          <Pressable
            onPress={() => router.push("/notifications")}
            hitSlop={8}
            style={styles.bellButton}
            accessibilityRole="button"
            accessibilityLabel={t("common.notifications")}
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={colors.text}
            />
            {unreadCount > 0 && (
              <View
                style={[styles.bellBadge, { [isRTL ? "left" : "right"]: 6 }]}
              >
                <Text style={styles.bellBadgeText}>{unreadCount}</Text>
              </View>
            )}
          </Pressable>
        </Row>

        <FadeSlideIn delay={40} style={styles.sectionGap}>
          <View style={[styles.motivationCard, shadows.lg]}>
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.motivationGradient}
            >
              <Ionicons
                name="sparkles"
                size={72}
                color="rgba(255,255,255,0.2)"
                style={[
                  styles.motivationIcon,
                  { [isRTL ? "left" : "right"]: spacing.sm },
                ]}
              />
              <Text style={styles.quoteText}>{quote}</Text>
              <Row style={styles.streakRow}>
                <Text style={styles.streakEmoji}>🔥</Text>
                <Text style={styles.streakText}>
                  {t("home.motivation.streak", {
                    count: displayUser.streakDays ?? 0,
                  })}
                </Text>
              </Row>
            </LinearGradient>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={90} style={styles.sectionGap}>
          <Card>
            <SectionHeader title={t("home.progress.title")} />
            <ProgressBar
              progress={overallProgress}
              label={t("home.progress.overall")}
              height={10}
            />
            <Row style={styles.progressStatsRow}>
              <Row style={styles.progressStat}>
                <Ionicons
                  name="book-outline"
                  size={18}
                  color={colors.primary}
                />
                <Text style={styles.progressStatText}>
                  {t("home.progress.lectures", {
                    completed: completedLectureCount,
                    total: totalLectureCount,
                  })}
                </Text>
              </Row>
              <Row style={styles.progressStat}>
                <Ionicons
                  name="help-circle-outline"
                  size={18}
                  color={colors.secondary}
                />
                <Text style={styles.progressStatText}>
                  {t("home.progress.quizzes", {
                    completed: completedQuizCount,
                    total: totalQuizCount,
                  })}
                </Text>
              </Row>
            </Row>
          </Card>
        </FadeSlideIn>

        <FadeSlideIn delay={140} style={styles.sectionGap}>
          <SectionHeader title={t("home.continueLearning.title")} />
          {continueItem ? (
            <Card onPress={() => router.push("/subjects")}>
              <Row style={styles.continueRow}>
                <View
                  style={[
                    styles.continueThumb,
                    { backgroundColor: `${continueItem.subject.color}22` },
                  ]}
                >
                  <Ionicons
                    name={continueItem.subject.icon}
                    size={30}
                    color={continueItem.subject.color}
                  />
                </View>
                <View style={styles.continueInfo}>
                  <Text style={styles.continueSubjectName}>
                    {continueItem.subject.name}
                  </Text>
                  <Text style={styles.continueLectureTitle} numberOfLines={1}>
                    {continueItem.lecture.title}
                  </Text>
                  <Text style={styles.continueDuration}>
                    {continueItem.lecture.durationMinutes} min
                  </Text>
                </View>
              </Row>
              <Button
                title={t("home.continueLearning.continue")}
                onPress={() => router.push("/subjects")}
                style={styles.continueButton}
              />
            </Card>
          ) : (
            <EmptyState
              icon="checkmark-done-circle-outline"
              title={t("home.continueLearning.allCaughtUp")}
            />
          )}
        </FadeSlideIn>

        <FadeSlideIn delay={190} style={styles.sectionGap}>
          <SectionHeader
            title={t("home.subjects.title")}
            actionLabel={t("home.subjects.seeAll")}
            onActionPress={() => router.push("/subjects")}
          />
          <FlatList
            horizontal
            data={subjects}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <Card
                onPress={() => router.push("/subjects")}
                style={styles.subjectCard}
              >
                <View
                  style={[
                    styles.subjectIconWrapper,
                    { backgroundColor: `${item.color}22` },
                  ]}
                >
                  <Ionicons name={item.icon} size={26} color={item.color} />
                </View>
                <Text style={styles.subjectName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.subjectMeta}>
                  {t("home.subjects.lecturesCount", {
                    count: item.lecturesCount,
                  })}
                </Text>
                <Badge
                  label={`${Math.round(item.progress * 100)}%`}
                  variant="primary"
                  style={styles.subjectBadge}
                />
              </Card>
            )}
          />
        </FadeSlideIn>

        <FadeSlideIn delay={240} style={styles.sectionGap}>
          <SectionHeader title={t("home.freeLectures.title")} />
          <FlatList
            horizontal
            data={freeLectures}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => {
              const subject = subjectById[item.subjectId];
              return (
                <Card style={styles.freeLectureCard}>
                  <View
                    style={[
                      styles.thumbnail,
                      {
                        backgroundColor: `${subject?.color ?? colors.primary}22`,
                      },
                    ]}
                  >
                    <Ionicons
                      name="play-circle-outline"
                      size={32}
                      color={subject?.color ?? colors.primary}
                    />
                    <Badge
                      label={t("home.freeLectures.free")}
                      variant="success"
                      style={[
                        styles.freeBadge,
                        { [isRTL ? "right" : "left"]: spacing.xs },
                      ]}
                    />
                  </View>
                  <Text style={styles.freeLectureTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  <Text style={styles.freeLectureDuration}>
                    {item.durationMinutes} min
                  </Text>
                  <Button
                    title={t("home.freeLectures.watch")}
                    size="sm"
                    onPress={() => {}}
                  />
                </Card>
              );
            }}
          />
        </FadeSlideIn>

        <FadeSlideIn delay={290} style={styles.sectionGap}>
          <SectionHeader title={t("home.upcomingQuizzes.title")} />
          {upcomingQuizzes.length === 0 ? (
            <EmptyState
              icon="calendar-outline"
              title={t("home.upcomingQuizzes.empty")}
            />
          ) : (
            <View style={styles.quizList}>
              {upcomingQuizzes.map((quiz) => {
                const subject = subjectById[quiz.subjectId];
                const daysRemaining = getDaysRemaining(quiz.scheduledAt);
                const remainingLabel =
                  daysRemaining <= 0
                    ? t("home.upcomingQuizzes.today")
                    : daysRemaining === 1
                      ? t("home.upcomingQuizzes.dayRemaining")
                      : t("home.upcomingQuizzes.daysRemaining", {
                          count: daysRemaining,
                        });

                return (
                  <Card key={quiz.id} style={styles.quizRow}>
                    <Row style={styles.quizRowContent}>
                      <View style={styles.quizDateBox}>
                        <Text style={styles.quizDateText}>
                          {formatShortDate(quiz.scheduledAt, language)}
                        </Text>
                      </View>
                      <View style={styles.quizInfo}>
                        <Text style={styles.quizTitle} numberOfLines={1}>
                          {quiz.title}
                        </Text>
                        <Text style={styles.quizSubject}>{subject?.name}</Text>
                      </View>
                      <Badge label={remainingLabel} variant="warning" />
                    </Row>
                  </Card>
                );
              })}
            </View>
          )}
        </FadeSlideIn>

        <FadeSlideIn delay={340} style={styles.sectionGap}>
          <Card style={styles.leaderboardCard}>
            <Row style={styles.leaderboardHeader}>
              <View style={styles.leaderboardIcon}>
                <Ionicons name="trophy" size={22} color={colors.warning} />
              </View>
              <Text style={styles.leaderboardTitle}>
                {t("home.leaderboard.title")}
              </Text>
            </Row>

            <View style={styles.leaderboardMetrics}>
              <View style={styles.leaderboardMetric}>
                <Text style={styles.metricLabel}>
                  {t("home.leaderboard.yourRank")}
                </Text>
                <Text style={styles.metricValue}>
                  {currentRank ? `#${currentRank}` : "-"}
                </Text>
              </View>
              <View style={styles.leaderboardMetric}>
                <Text style={styles.metricLabel}>
                  {t("home.leaderboard.currentXp")}
                </Text>
                <Text style={styles.metricValue}>{currentXp}</Text>
              </View>
            </View>

            {topStudent && (
              <View style={styles.topStudentPanel}>
                <Row style={styles.topStudentRow}>
                  <View style={styles.topStudentInfo}>
                    <Text style={styles.metricLabel}>
                      {t("home.leaderboard.topStudent")}
                    </Text>
                    <Text style={styles.topStudentName} numberOfLines={1}>
                      {topStudent.name}
                    </Text>
                  </View>
                  <Badge
                    label={t("home.leaderboard.points", {
                      count: topStudent.points,
                    })}
                    variant="success"
                  />
                </Row>
              </View>
            )}

            <Button
              title={t("home.leaderboard.viewFull")}
              variant="ghost"
              onPress={() => router.push("/leaderboard")}
            />
          </Card>
        </FadeSlideIn>

        <FadeSlideIn delay={390} style={styles.sectionGap}>
          <View style={[styles.aiCard, shadows.lg]}>
            <Pressable onPress={() => router.push("/ai")}>
              <LinearGradient
                colors={[colors.secondary, colors.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.aiGradient}
              >
                <Ionicons name="sparkles" size={28} color={colors.white} />
                <Text style={styles.aiTitle}>{t("home.ai.title")}</Text>
                <Text style={styles.aiSubtitle}>{t("home.ai.subtitle")}</Text>
                <Button
                  title={t("home.ai.openAssistant")}
                  onPress={() => router.push("/ai")}
                  variant="light"
                  fullWidth={false}
                />
              </LinearGradient>
            </Pressable>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={440} style={styles.sectionGapLast}>
          <SectionHeader title={t("home.announcements.title")} />
          {recentAnnouncements.map((item) => {
            const meta =
              ANNOUNCEMENT_META[item.type] ?? ANNOUNCEMENT_META.announcement;
            return (
              <Card key={item.id} style={styles.announcementCard}>
                <Row style={styles.announcementRow}>
                  <View
                    style={[
                      styles.announcementIcon,
                      { backgroundColor: meta.bg },
                    ]}
                  >
                    <Ionicons name={meta.icon} size={20} color={meta.color} />
                  </View>
                  <View style={styles.announcementInfo}>
                    <Text style={styles.announcementTitle}>
                      {resolveNotificationText(t, item, "title")}
                    </Text>
                    <Text style={styles.announcementMessage} numberOfLines={2}>
                      {resolveNotificationText(t, item, "message")}
                    </Text>
                  </View>
                  {!item.read && <View style={styles.unreadDot} />}
                </Row>
              </Card>
            );
          })}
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
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  sectionGapLast: {
    marginBottom: spacing.md,
  },

  appBar: {
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.xl,
  },
  appBarLeft: {
    alignItems: "center",
    gap: spacing.sm,
    flexShrink: 1,
  },
  appBarSkeletonText: {
    gap: spacing.xxs,
  },
  greeting: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  stageBadge: {
    marginTop: spacing.xxs,
  },
  bellButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bellBadge: {
    position: "absolute",
    top: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
  },
  bellBadgeText: {
    fontSize: 10,
    fontWeight: typography.weight.bold,
    color: colors.white,
  },

  motivationCard: {
    borderRadius: radius.xxl,
    overflow: "hidden",
  },
  motivationGradient: {
    padding: spacing.lg,
  },
  motivationIcon: {
    position: "absolute",
    top: spacing.sm,
  },
  quoteText: {
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    fontWeight: typography.weight.medium,
    color: colors.white,
    marginBottom: spacing.md,
  },
  streakRow: {
    alignItems: "center",
    gap: spacing.xxs,
  },
  streakEmoji: {
    fontSize: typography.size.md,
  },
  streakText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.white,
  },

  progressStatsRow: {
    justifyContent: "space-between",
    marginTop: spacing.md,
  },
  progressStat: {
    alignItems: "center",
    gap: spacing.xxs,
  },
  progressStatText: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
  },

  continueRow: {
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  continueThumb: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  continueInfo: {
    flex: 1,
  },
  continueSubjectName: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.primary,
    textTransform: "uppercase",
  },
  continueLectureTitle: {
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.text,
    marginTop: 2,
  },
  continueDuration: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
    marginTop: 2,
  },
  continueButton: {},

  horizontalList: {
    gap: spacing.md,
    paddingRight: spacing.xs,
  },
  subjectCard: {
    width: 140,
  },
  subjectIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  subjectName: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  subjectMeta: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: 2,
    marginBottom: spacing.xs,
  },
  subjectBadge: {
    alignSelf: "flex-start",
  },

  freeLectureCard: {
    width: 180,
  },
  thumbnail: {
    height: 88,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
    position: "relative",
  },
  freeBadge: {
    position: "absolute",
    top: spacing.xs,
  },
  freeLectureTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
    marginBottom: 2,
    minHeight: typography.lineHeight.sm * 2,
  },
  freeLectureDuration: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginBottom: spacing.sm,
  },

  quizList: {
    gap: spacing.sm,
  },
  quizRow: {
    padding: spacing.sm,
  },
  quizRowContent: {
    alignItems: "center",
    gap: spacing.sm,
  },
  quizDateBox: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
  quizDateText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
    color: colors.primary,
  },
  quizInfo: {
    flex: 1,
  },
  quizTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
  quizSubject: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: 2,
  },
  leaderboardCard: {
    gap: spacing.md,
  },
  leaderboardHeader: {
    alignItems: "center",
    gap: spacing.sm,
  },
  leaderboardIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.warningLight,
  },
  leaderboardTitle: {
    flex: 1,
    fontSize: typography.size.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  leaderboardMetrics: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  leaderboardMetric: {
    flex: 1,
    minHeight: 82,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.background,
    justifyContent: "center",
  },
  metricLabel: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },
  metricValue: {
    marginTop: spacing.xxs,
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  topStudentPanel: {
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.successLight,
  },
  topStudentRow: {
    alignItems: "center",
    gap: spacing.sm,
  },
  topStudentInfo: {
    flex: 1,
  },
  topStudentName: {
    marginTop: spacing.xxs,
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },

  aiCard: {
    borderRadius: radius.xxl,
    overflow: "hidden",
  },
  aiGradient: {
    padding: spacing.lg,
  },
  aiTitle: {
    fontSize: typography.size.md,
    fontWeight: typography.weight.bold,
    color: colors.white,
    marginTop: spacing.sm,
  },
  aiSubtitle: {
    fontSize: typography.size.sm,
    color: "rgba(255,255,255,0.85)",
    marginTop: spacing.xxs,
    marginBottom: spacing.lg,
  },

  announcementCard: {
    marginBottom: spacing.sm,
  },
  announcementRow: {
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  announcementIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  announcementInfo: {
    flex: 1,
  },
  announcementTitle: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  announcementMessage: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
    marginTop: 2,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginTop: 4,
  },
});
