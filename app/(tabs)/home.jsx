import { FlatList, Image, Pressable, StyleSheet, View } from "react-native";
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
import useHome from "../../hooks/useHome";
import { getDaysRemaining, formatShortDate } from "../../utils/dateUtils";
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

// Every bilingual field on this backend is { ar, en } — falls back to
// whichever language has a value if the active one is missing.
function pickText(field, language) {
  if (!field) return "";
  if (typeof field === "string") return field;
  return field[language] || field.en || field.ar || "";
}

export default function HomeScreen() {
  const { t, isRTL, language } = useLanguage();
  const {
    userName,
    stageId,
    stageName,
    subjects,
    freeLectures,
    quizzesSection,
    upcomingQuizzes,
    completedQuizCount,
    totalQuizCount,
    notifications,
    isInitialLoading,
    refresh,
  } = useHome(language);

  const overallQuizProgress = totalQuizCount ? completedQuizCount / totalQuizCount : 0;

  if (isInitialLoading) {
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
        <Skeleton height={110} radius={radius.xl} style={styles.sectionGap} />
        <Skeleton height={140} radius={radius.xxl} style={styles.sectionGap} />
        <Skeleton height={160} radius={radius.xl} style={styles.sectionGap} />
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Row style={styles.appBar}>
          <Row style={styles.appBarLeft}>
            <Avatar name={userName} size={48} />
            <View style={styles.appBarLeftText}>
              <Text style={styles.greeting} numberOfLines={1}>
                {t("home.greeting", { name: userName ?? t("home.guest") })}
              </Text>
              {stageName && (
                <Badge label={stageName} variant="primary" style={styles.stageBadge} />
              )}
            </View>
          </Row>

          <Pressable
            onPress={() => router.push("/notifications")}
            hitSlop={8}
            style={styles.bellButton}
            accessibilityRole="button"
            accessibilityLabel={t("common.notifications")}
          >
            <Ionicons name="notifications-outline" size={22} color={colors.text} />
            {(notifications.data?.length ?? 0) > 0 && (
              <View style={[styles.bellDot, { [isRTL ? "left" : "right"]: 10 }]} />
            )}
          </Pressable>
        </Row>

        {totalQuizCount > 0 && (
          <FadeSlideIn delay={90} style={styles.sectionGap}>
            <Card>
              <SectionHeader title={t("home.progress.title")} />
              <ProgressBar
                progress={overallQuizProgress}
                label={t("home.progress.overall")}
                height={10}
              />
              <Row style={styles.progressStatsRow}>
                <Row style={styles.progressStat}>
                  <Ionicons name="help-circle-outline" size={18} color={colors.secondary} />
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
        )}

        {stageId && (
          <FadeSlideIn delay={140} style={styles.sectionGap}>
            <SectionHeader
              title={t("home.subjects.title")}
              actionLabel={t("home.subjects.seeAll")}
              onActionPress={() => router.push("/subjects")}
            />
            {subjects.error ? (
              <EmptyState
                icon="alert-circle-outline"
                title={t("common.loadFailed")}
                actionLabel={t("common.retry")}
                onActionPress={refresh}
              />
            ) : subjects.data?.length === 0 ? (
              <EmptyState icon="book-outline" title={t("home.subjects.empty")} />
            ) : (
              <FlatList
                horizontal
                data={subjects.data ?? []}
                keyExtractor={(item) => item._id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.horizontalList}
                renderItem={({ item }) => (
                  <Card onPress={() => router.push("/subjects")} style={styles.subjectCard}>
                    <View style={styles.subjectIconWrapper}>
                      <Ionicons name="book-outline" size={26} color={colors.primary} />
                    </View>
                    <Text style={styles.subjectName} numberOfLines={2}>
                      {pickText(item.name, language)}
                    </Text>
                  </Card>
                )}
              />
            )}
          </FadeSlideIn>
        )}

        <FadeSlideIn delay={190} style={styles.sectionGap}>
          <SectionHeader title={t("home.freeLectures.title")} />
          {freeLectures.error ? (
            <EmptyState
              icon="alert-circle-outline"
              title={t("common.loadFailed")}
              actionLabel={t("common.retry")}
              onActionPress={refresh}
            />
          ) : freeLectures.data?.length === 0 ? (
            <EmptyState icon="play-circle-outline" title={t("home.freeLectures.empty")} />
          ) : (
            <FlatList
              horizontal
              data={freeLectures.data ?? []}
              keyExtractor={(item) => item._id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              renderItem={({ item }) => {
                const subjectName = pickText(item.assignment?.subject?.name, language);
                return (
                  <Card style={styles.freeLectureCard}>
                    <View style={styles.thumbnail}>
                      {item.thumbnail?.url ? (
                        <Image
                          source={{ uri: item.thumbnail.url }}
                          style={StyleSheet.absoluteFillObject}
                          resizeMode="cover"
                        />
                      ) : (
                        <Ionicons name="play-circle-outline" size={32} color={colors.primary} />
                      )}
                      <Badge
                        label={t("home.freeLectures.free")}
                        variant="success"
                        style={[styles.freeBadge, { [isRTL ? "right" : "left"]: spacing.xs }]}
                      />
                    </View>
                    <Text style={styles.freeLectureTitle} numberOfLines={2}>
                      {pickText(item.title, language)}
                    </Text>
                    {!!subjectName && (
                      <Text style={styles.freeLectureSubject} numberOfLines={1}>
                        {subjectName}
                      </Text>
                    )}
                    {!!item.estimatedDuration && (
                      <Text style={styles.freeLectureDuration}>
                        {item.estimatedDuration} min
                      </Text>
                    )}
                    <Button
                      title={t("home.freeLectures.watch")}
                      size="sm"
                      onPress={() => router.push("/subjects")}
                    />
                  </Card>
                );
              }}
            />
          )}
        </FadeSlideIn>

        <FadeSlideIn delay={240} style={styles.sectionGap}>
          <SectionHeader title={t("home.upcomingQuizzes.title")} />
          {quizzesSection.error ? (
            <EmptyState
              icon="alert-circle-outline"
              title={t("common.loadFailed")}
              actionLabel={t("common.retry")}
              onActionPress={refresh}
            />
          ) : upcomingQuizzes.length === 0 ? (
            <EmptyState icon="calendar-outline" title={t("home.upcomingQuizzes.empty")} />
          ) : (
            <View style={styles.quizList}>
              {upcomingQuizzes.map((quiz) => {
                const daysRemaining = getDaysRemaining(quiz.startDate);
                const remainingLabel =
                  daysRemaining <= 0
                    ? t("home.upcomingQuizzes.today")
                    : daysRemaining === 1
                      ? t("home.upcomingQuizzes.dayRemaining")
                      : t("home.upcomingQuizzes.daysRemaining", { count: daysRemaining });
                const subjectName = pickText(quiz.lecture?.assignment?.subject?.name, language);

                return (
                  <Card key={quiz._id} style={styles.quizRow}>
                    <Row style={styles.quizRowContent}>
                      <View style={styles.quizDateBox}>
                        <Text style={styles.quizDateText}>
                          {formatShortDate(quiz.startDate, language)}
                        </Text>
                      </View>
                      <View style={styles.quizInfo}>
                        <Text style={styles.quizTitle} numberOfLines={1}>
                          {pickText(quiz.title, language)}
                        </Text>
                        {!!subjectName && <Text style={styles.quizSubject}>{subjectName}</Text>}
                      </View>
                      <Badge label={remainingLabel} variant="warning" />
                    </Row>
                  </Card>
                );
              })}
            </View>
          )}
        </FadeSlideIn>

        <FadeSlideIn delay={290} style={styles.sectionGap}>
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

        <FadeSlideIn delay={340} style={styles.sectionGapLast}>
          <SectionHeader title={t("home.announcements.title")} />
          {notifications.error ? (
            <EmptyState
              icon="alert-circle-outline"
              title={t("common.loadFailed")}
              actionLabel={t("common.retry")}
              onActionPress={refresh}
            />
          ) : notifications.data?.length === 0 ? (
            <EmptyState icon="notifications-outline" title={t("home.announcements.empty")} />
          ) : (
            (notifications.data ?? []).map((item) => {
              const meta = ANNOUNCEMENT_META[item.type] ?? ANNOUNCEMENT_META.announcement;
              return (
                <Card key={item._id} style={styles.announcementCard}>
                  <Row style={styles.announcementRow}>
                    <View style={[styles.announcementIcon, { backgroundColor: meta.bg }]}>
                      <Ionicons name={meta.icon} size={20} color={meta.color} />
                    </View>
                    <View style={styles.announcementInfo}>
                      <Text style={styles.announcementTitle}>
                        {pickText(item.title, language)}
                      </Text>
                      <Text style={styles.announcementMessage} numberOfLines={2}>
                        {pickText(item.body, language)}
                      </Text>
                    </View>
                  </Row>
                </Card>
              );
            })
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
    minWidth: 0,
  },
  appBarLeftText: {
    flexShrink: 1,
    minWidth: 0,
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
    alignSelf: "flex-start",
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
    flexShrink: 0,
  },
  bellDot: {
    position: "absolute",
    top: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.danger,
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
    backgroundColor: colors.primaryLight,
  },
  subjectName: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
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
    overflow: "hidden",
    backgroundColor: colors.primaryLight,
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
  freeLectureSubject: {
    fontSize: typography.size.xs,
    color: colors.primary,
    marginBottom: 2,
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
});
