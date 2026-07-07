import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import SectionHeader from '../../components/layout/SectionHeader';
import Row from '../../components/layout/Row';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Text from '../../components/ui/Text';
import ProgressBar from '../../components/ui/ProgressBar';
import FadeSlideIn from '../../components/ui/FadeSlideIn';
import Skeleton from '../../components/ui/Skeleton';
import { useLanguage } from '../../hooks/useLanguage';
import useAuthStore from '../../store/authStore';
import useProgressStore from '../../store/progressStore';
import authService from '../../services/authService';
import leaderboardService from '../../services/leaderboardService';
import { colors, radius, shadows, spacing, typography } from '../../theme';

function formatDate(value) {
  return new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

function StatCard({ icon, label, value, progress, color = colors.primary, width }) {
  return (
    <Card style={[styles.statCard, { width }]}>
      <Row style={styles.statTopRow}>
        <View style={[styles.statIcon, { backgroundColor: `${color}22` }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <Text style={styles.statValue}>{value}</Text>
      </Row>
      <Text style={styles.statLabel}>{label}</Text>
      {typeof progress === 'number' && <ProgressBar progress={progress} height={6} color={color} />}
    </Card>
  );
}

function CompactSummaryCard({ icon, title, primary, secondary, progress, actionLabel, onPress }) {
  return (
    <Card style={styles.summaryCard}>
      <Row style={styles.summaryRow}>
        <View style={styles.summaryIcon}>
          <Ionicons name={icon} size={22} color={colors.primary} />
        </View>
        <View style={styles.summaryInfo}>
          <Text style={styles.summaryTitle}>{title}</Text>
          <Text style={styles.summaryPrimary}>{primary}</Text>
          {secondary && <Text style={styles.summarySecondary}>{secondary}</Text>}
        </View>
        <Button title={actionLabel} size="sm" fullWidth={false} onPress={onPress} />
      </Row>
      {typeof progress === 'number' && <ProgressBar progress={progress} height={6} />}
    </Card>
  );
}

function SettingsCard() {
  const { t } = useLanguage();
  return (
    <Card onPress={() => router.push('/settings')} style={styles.settingsCard} accessibilityRole="button">
      <Row style={styles.summaryRow}>
        <View style={styles.summaryIcon}>
          <Ionicons name="settings-outline" size={22} color={colors.primary} />
        </View>
        <View style={styles.summaryInfo}>
          <Text style={styles.summaryTitle}>{t('profile.settings')}</Text>
          <Text style={styles.summarySecondary}>{t('profile.settingsSubtitle')}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.subtitle} />
      </Row>
    </Card>
  );
}

export default function ProfileScreen() {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const authUser = useAuthStore((state) => state.user);
  const isSubscribed = useAuthStore((state) => state.isSubscribed);
  const completedLectureIds = useProgressStore((state) => state.completedLectureIds);
  const completedQuizIds = useProgressStore((state) => state.completedQuizIds);
  const quizScores = useProgressStore((state) => state.quizScores);
  const xp = useProgressStore((state) => state.xp);

  const [isLoading, setIsLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [rank, setRank] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      setIsLoading(true);
      const profileResult = await authService.getProfileDashboard();
      const leaderboard = await leaderboardService.getLeaderboard({ universityId: profileResult.user.universityId });
      if (!isMounted) return;
      setDashboard(profileResult);
      setRank(leaderboard.find((entry) => entry.userId === profileResult.user.id)?.rank ?? null);
      setIsLoading(false);
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const user = { ...(dashboard?.user ?? {}), ...(authUser ?? {}) };
  const subscription = dashboard?.subscription;
  const subscribed = isSubscribed || subscription?.active;
  const completedQuizzes = Math.max(completedQuizIds.length, Object.keys(quizScores).length);
  const averageQuizScore = useMemo(() => {
    const scores = Object.values(quizScores);
    if (!scores.length) return dashboard?.stats.averageQuizScore ?? 0;
    return Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 100);
  }, [quizScores, dashboard?.stats.averageQuizScore]);
  const bestQuizScore = useMemo(() => {
    const scores = Object.values(quizScores);
    if (!scores.length) return dashboard?.stats.bestQuizScore ?? 0;
    return Math.round(Math.max(...scores) * 100);
  }, [quizScores, dashboard?.stats.bestQuizScore]);

  const columns = width >= 760 ? 4 : 2;
  const contentWidth = Math.min(width, 760) - spacing.lg * 2;
  const statWidth = (contentWidth - spacing.sm * (columns - 1)) / columns;
  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={220} radius={radius.xxl} style={styles.sectionGap} />
          <Skeleton height={150} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={180} radius={radius.xl} />
        </View>
      </Screen>
    );
  }

  const progressCards = [
    { icon: 'trending-up-outline', label: t('profile.overallProgress'), value: '68%', progress: 0.68, color: colors.primary },
    { icon: 'play-circle-outline', label: t('profile.completedLectures'), value: completedLectureIds.length || 5, progress: 0.45, color: colors.secondary },
    { icon: 'help-circle-outline', label: t('profile.completedQuizzes'), value: completedQuizzes || 4, progress: 0.5, color: colors.success },
    { icon: 'sparkles-outline', label: t('profile.xp'), value: xp || user.points || 0, progress: 0.72, color: colors.warning },
  ];

  const studyStats = [
    { icon: 'time-outline', label: t('profile.studyHours'), value: dashboard.stats.studyHours },
    { icon: 'flame-outline', label: t('profile.dailyStreak'), value: user.streakDays ?? 0 },
    { icon: 'analytics-outline', label: t('profile.averageQuizScore'), value: `${averageQuizScore}%` },
    { icon: 'ribbon-outline', label: t('profile.bestQuizScore'), value: `${bestQuizScore}%` },
    { icon: 'library-outline', label: t('profile.subjectsCompleted'), value: dashboard.stats.subjectsCompleted },
    { icon: 'videocam-outline', label: t('profile.lecturesWatched'), value: dashboard.stats.lecturesWatched },
  ];

  const unlockedAchievements = dashboard.achievements.filter((achievement) => achievement.unlocked).length;
  const achievementProgress = dashboard.achievements.length ? unlockedAchievements / dashboard.achievements.length : 0;
  const latestCertificateDate = dashboard.certificates
    .map((certificate) => certificate.completedAt)
    .filter(Boolean)
    .sort((a, b) => new Date(b) - new Date(a))[0];

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('profile.title')} subtitle={t('profile.subtitle')} />

        <FadeSlideIn delay={30} style={styles.sectionGap}>
          <View style={[styles.heroWrapper, shadows.lg]}>
            <LinearGradient colors={[colors.primary, colors.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
              <Row style={styles.heroTopRow}>
                <Avatar name={user.name} uri={user.avatar} size={82} />
                <View style={styles.heroInfo}>
                  <Row style={styles.nameRow}>
                    <Text style={styles.heroName}>{user.name}</Text>
                    {subscribed && <Badge label={t('profile.premium')} variant="success" />}
                  </Row>
                  <Text style={styles.heroMeta}>{t(`auth.stage.stage${user.year}.title`)}</Text>
                  <Text style={styles.heroMeta}>{t('profile.university')}: {dashboard.user.universityName}</Text>
                </View>
              </Row>
              <Row style={styles.heroBadgeRow}>
                <Badge label={subscribed ? t('profile.subscribed') : t('profile.notSubscribed')} variant={subscribed ? 'success' : 'warning'} />
                <Badge label={`${t('profile.currentRank')} #${rank ?? 2}`} variant="neutral" />
              </Row>
            </LinearGradient>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={70} style={styles.sectionGap}>
          <SectionHeader title={t('profile.academicProgress')} />
          <View style={styles.statsGrid}>
            {progressCards.map((item) => (
              <StatCard key={item.label} {...item} width={statWidth} />
            ))}
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={110} style={styles.sectionGap}>
          <SectionHeader title={t('profile.studyStatistics')} />
          <View style={styles.statsGrid}>
            {studyStats.map((item) => (
              <StatCard key={item.label} {...item} width={statWidth} color={colors.primary} />
            ))}
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={150} style={styles.sectionGap}>
          <SectionHeader title={t('profile.subscription')} />
          <Card>
            <Row style={styles.subscriptionRow}>
              <View style={styles.subscriptionIcon}>
                <Ionicons name="star-outline" size={24} color={colors.primary} />
              </View>
              <View style={styles.subscriptionInfo}>
                <Text style={styles.subscriptionTitle}>{t(`profile.subscriptionDetails.${subscription.planKey}`)}</Text>
                <Text style={styles.subscriptionMeta}>{t('profile.remainingDays', { count: subscription.remainingDays })}</Text>
                <Text style={styles.subscriptionMeta}>{t('profile.expirationDate', { date: formatDate(subscription.expiresAt) })}</Text>
              </View>
            </Row>
            <Row style={styles.subscriptionActions}>
              <Button title={t('profile.activateNewCode')} variant="outline" fullWidth={false} onPress={() => router.push('/subscription-details')} style={styles.flexButton} />
              <Button title={t('profile.viewSubscription')} fullWidth={false} onPress={() => router.push('/subscription-details')} style={styles.flexButton} />
            </Row>
          </Card>
        </FadeSlideIn>

        <FadeSlideIn delay={190} style={styles.sectionGap}>
          <CompactSummaryCard
            icon="trophy-outline"
            title={t('profile.achievements')}
            primary={t('profile.unlockedAchievements', { count: unlockedAchievements })}
            secondary={t('profile.achievementSummary', { completed: unlockedAchievements, total: dashboard.achievements.length })}
            progress={achievementProgress}
            actionLabel={t('profile.viewAll')}
            onPress={() => router.push('/achievements')}
          />
        </FadeSlideIn>

        <FadeSlideIn delay={230} style={styles.sectionGap}>
          <CompactSummaryCard
            icon="school-outline"
            title={t('profile.certificates')}
            primary={t('profile.totalCertificates', { count: dashboard.certificates.length })}
            secondary={
              latestCertificateDate
                ? t('profile.latestCertificate', { date: formatDate(latestCertificateDate) })
                : t('profile.noCertificatesYet')
            }
            actionLabel={t('profile.viewAll')}
            onPress={() => router.push('/certificates')}
          />
        </FadeSlideIn>

        <FadeSlideIn delay={270} style={styles.sectionGapLast}>
          <SettingsCard />
        </FadeSlideIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  sectionGap: { marginBottom: spacing.xl },
  sectionGapLast: { marginBottom: spacing.md },
  heroWrapper: { borderRadius: radius.xxl, overflow: 'hidden' },
  hero: { padding: spacing.lg, gap: spacing.lg },
  heroTopRow: { alignItems: 'center', gap: spacing.md },
  heroInfo: { flex: 1 },
  nameRow: { alignItems: 'center', gap: spacing.xs },
  heroName: { flex: 1, fontSize: typography.size.xl, fontWeight: typography.weight.bold, color: colors.white },
  heroMeta: { marginTop: spacing.xxs, fontSize: typography.size.sm, color: 'rgba(255,255,255,0.86)' },
  heroBadgeRow: { alignItems: 'center', gap: spacing.sm },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  statCard: { minHeight: 118, gap: spacing.xs },
  statTopRow: { alignItems: 'center', justifyContent: 'space-between' },
  statIcon: { width: 38, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  statValue: { fontSize: typography.size.lg, fontWeight: typography.weight.bold, color: colors.text },
  statLabel: { fontSize: typography.size.xs, color: colors.subtitle },
  subscriptionRow: { alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
  subscriptionIcon: { width: 52, height: 52, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  subscriptionInfo: { flex: 1 },
  subscriptionTitle: { fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.text },
  subscriptionMeta: { marginTop: 2, fontSize: typography.size.xs, color: colors.subtitle },
  subscriptionActions: { alignItems: 'center', gap: spacing.sm },
  flexButton: { flex: 1, minHeight: 46 },
  summaryCard: { gap: spacing.md },
  summaryRow: { alignItems: 'center', gap: spacing.sm },
  summaryIcon: { width: 48, height: 48, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  summaryInfo: { flex: 1, gap: spacing.xxs },
  summaryTitle: { fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.text },
  summaryPrimary: { fontSize: typography.size.sm, fontWeight: typography.weight.semibold, color: colors.text },
  summarySecondary: { fontSize: typography.size.sm, color: colors.subtitle },
  settingsCard: { minHeight: 92 },
});
