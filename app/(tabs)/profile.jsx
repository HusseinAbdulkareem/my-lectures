import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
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

function AchievementMiniCard({ achievement }) {
  const { t } = useLanguage();
  return (
    <Card style={[styles.achievementCard, !achievement.unlocked && styles.lockedCard]}>
      <View style={[styles.achievementIcon, achievement.unlocked ? styles.achievementUnlocked : styles.achievementLocked]}>
        <Ionicons name={achievement.icon} size={22} color={achievement.unlocked ? colors.success : colors.subtitle} />
      </View>
      <Text style={styles.achievementTitle} numberOfLines={2}>
        {t(`profile.achievementTitles.${achievement.titleKey}`)}
      </Text>
      <Badge
        label={achievement.unlocked ? t('profile.unlocked') : t('profile.locked')}
        variant={achievement.unlocked ? 'success' : 'neutral'}
      />
      {!achievement.unlocked && <ProgressBar progress={achievement.progress ?? 0} height={6} />}
    </Card>
  );
}

function CertificateMiniCard({ certificate }) {
  const { t } = useLanguage();
  return (
    <Card style={styles.certificateCard}>
      <Row style={styles.certificateTopRow}>
        <View style={styles.certificateIcon}>
          <Ionicons name="school-outline" size={22} color={colors.primary} />
        </View>
        <Badge label={t('profile.completed')} variant="success" />
      </Row>
      <Text style={styles.certificateTitle}>{t(`profile.certificateTitles.${certificate.titleKey}`)}</Text>
      <Text style={styles.certificateSubject}>{t(`profile.subjects.${certificate.subjectKey}`)}</Text>
      <Text style={styles.certificateDate}>{formatDate(certificate.completedAt)}</Text>
    </Card>
  );
}

function QuickAction({ icon, label, onPress, width }) {
  return (
    <Card onPress={onPress} style={[styles.quickAction, { width }]} accessibilityRole="button">
      <View style={styles.quickActionIcon}>
        <Ionicons name={icon} size={21} color={colors.primary} />
      </View>
      <Text style={styles.quickActionLabel} numberOfLines={2}>
        {label}
      </Text>
    </Card>
  );
}

export default function ProfileScreen() {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const authUser = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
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
  const actionWidth = width >= 760 ? (contentWidth - spacing.sm * 4) / 5 : (contentWidth - spacing.sm) / 2;

  const handleLogout = () => {
    Alert.alert(t('profile.logoutTitle'), t('profile.logoutMessage'), [
      { text: t('profile.cancel'), style: 'cancel' },
      {
        text: t('profile.confirmLogout'),
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/welcome');
        },
      },
    ]);
  };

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

  const quickActions = [
    { icon: 'create-outline', label: t('profile.editProfile'), route: '/edit-profile' },
    { icon: 'notifications-outline', label: t('profile.notifications'), route: '/notifications' },
    { icon: 'settings-outline', label: t('profile.settings'), alert: t('profile.settingsSoon') },
    { icon: 'chatbubble-ellipses-outline', label: t('profile.support'), alert: t('profile.supportSoon') },
    { icon: 'information-circle-outline', label: t('profile.about'), alert: t('profile.aboutSoon') },
  ];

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
          <SectionHeader title={t('profile.achievements')} actionLabel={t('profile.viewAll')} onActionPress={() => router.push('/achievements')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
            {dashboard.achievements.map((achievement) => (
              <AchievementMiniCard key={achievement.id} achievement={achievement} />
            ))}
          </ScrollView>
        </FadeSlideIn>

        <FadeSlideIn delay={230} style={styles.sectionGap}>
          <SectionHeader title={t('profile.certificates')} actionLabel={t('profile.viewAll')} onActionPress={() => router.push('/certificates')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
            {dashboard.certificates.map((certificate) => (
              <CertificateMiniCard key={certificate.id} certificate={certificate} />
            ))}
          </ScrollView>
        </FadeSlideIn>

        <FadeSlideIn delay={270} style={styles.sectionGap}>
          <SectionHeader title={t('profile.quickActions')} />
          <View style={styles.quickGrid}>
            {quickActions.map((action) => (
              <QuickAction
                key={action.label}
                icon={action.icon}
                label={action.label}
                width={actionWidth}
                onPress={() => (action.route ? router.push(action.route) : Alert.alert(action.label, action.alert))}
              />
            ))}
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={310} style={styles.sectionGapLast}>
          <Button title={t('profile.logout')} variant="outline" onPress={handleLogout} />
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
  horizontalList: { flexDirection: 'row', gap: spacing.md, paddingRight: spacing.xs },
  achievementCard: { width: 160, gap: spacing.sm },
  lockedCard: { opacity: 0.78 },
  achievementIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  achievementUnlocked: { backgroundColor: colors.successLight },
  achievementLocked: { backgroundColor: colors.background },
  achievementTitle: { minHeight: typography.lineHeight.sm * 2, fontSize: typography.size.sm, fontWeight: typography.weight.bold, color: colors.text },
  certificateCard: { width: 190, gap: spacing.xs },
  certificateTopRow: { alignItems: 'center', justifyContent: 'space-between' },
  certificateIcon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  certificateTitle: { fontSize: typography.size.sm, fontWeight: typography.weight.bold, color: colors.text },
  certificateSubject: { fontSize: typography.size.xs, color: colors.subtitle },
  certificateDate: { fontSize: typography.size.xs, color: colors.placeholder },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  quickAction: { minHeight: 96, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  quickActionIcon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  quickActionLabel: { fontSize: typography.size.sm, fontWeight: typography.weight.semibold, color: colors.text, textAlign: 'center' },
});
