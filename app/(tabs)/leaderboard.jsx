import { useEffect, useMemo, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import EmptyState from '../../components/layout/EmptyState';
import Row from '../../components/layout/Row';
import Card from '../../components/ui/Card';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Chip from '../../components/ui/Chip';
import SearchInput from '../../components/ui/SearchInput';
import Skeleton from '../../components/ui/Skeleton';
import Text from '../../components/ui/Text';
import FadeSlideIn from '../../components/ui/FadeSlideIn';
import { useLanguage } from '../../hooks/useLanguage';
import useAuthStore from '../../store/authStore';
import leaderboardService from '../../services/leaderboardService';
import { currentUser } from '../../mock/users';
import { colors, radius, spacing, typography } from '../../theme';

const FILTERS = ['weekly', 'monthly', 'allTime'];
const CONTENT_MAX_WIDTH = spacing.huge * 13 + spacing.xxl;
const CURRENT_ICON_SIZE = spacing.xxl + spacing.lg;
const RANK_BADGE_SIZE = spacing.xxl + spacing.sm;

function getDisplayPoints(points, filter) {
  if (filter === 'weekly') return Math.max(1, Math.round(points * 0.18));
  if (filter === 'monthly') return Math.max(1, Math.round(points * 0.48));
  return points;
}

function StudentRow({ entry, isCurrentUser, index }) {
  const { t } = useLanguage();

  return (
    <Card style={[styles.studentCard, isCurrentUser && styles.currentUserCard]} elevated={index < 3}>
      <Row style={styles.studentRow}>
        <View style={[styles.rankBadge, index < 3 && styles.rankBadgeTop]}>
          <Text style={[styles.rankText, index < 3 && styles.rankTextTop]}>#{entry.displayRank}</Text>
        </View>
        <Avatar name={entry.name} size={44} />
        <View style={styles.studentInfo}>
          <Row style={styles.nameRow}>
            <Text style={styles.studentName} numberOfLines={1}>{entry.name}</Text>
            {isCurrentUser && <Badge label={t('leaderboard.currentUser')} variant="primary" />}
          </Row>
          <Text style={styles.studentMeta}>{t('leaderboard.xp', { count: entry.displayPoints })}</Text>
        </View>
        {index < 3 && <Ionicons name="trophy" size={20} color={colors.warning} />}
      </Row>
    </Card>
  );
}

export default function LeaderboardScreen() {
  const { t } = useLanguage();
  const user = useAuthStore((state) => state.user) ?? currentUser;
  const [isLoading, setIsLoading] = useState(true);
  const [entries, setEntries] = useState([]);
  const [filter, setFilter] = useState('weekly');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function loadLeaderboard() {
      setIsLoading(true);
      const result = await leaderboardService.getLeaderboard({ universityId: user.universityId });
      if (!isMounted) return;
      setEntries(result);
      setIsLoading(false);
    }

    loadLeaderboard();

    return () => {
      isMounted = false;
    };
  }, [user.universityId]);

  const rankedEntries = useMemo(
    () =>
      entries
        .map((entry) => ({
          ...entry,
          displayPoints: getDisplayPoints(entry.points, filter),
        }))
        .sort((a, b) => b.displayPoints - a.displayPoints)
        .map((entry, index) => ({ ...entry, displayRank: index + 1 })),
    [entries, filter]
  );

  const currentEntry = rankedEntries.find((entry) => entry.userId === user.id);
  const topStudents = rankedEntries.slice(0, 3);
  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rankedEntries;
    return rankedEntries.filter((entry) => entry.name.toLowerCase().includes(q));
  }, [rankedEntries, query]);

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={180} style={styles.sectionGap} />
          <Skeleton height={130} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={48} radius={radius.md} style={styles.sectionGap} />
          <Skeleton height={260} radius={radius.xl} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('leaderboard.title')} subtitle={t('leaderboard.subtitle')} showBack />

        <FadeSlideIn delay={30} style={styles.sectionGap}>
          <Card style={styles.currentCard}>
            <Row style={styles.currentRow}>
              <View style={styles.currentIcon}>
                <Ionicons name="trophy" size={typography.size.xl} color={colors.warning} />
              </View>
              <View style={styles.currentInfo}>
                <Text style={styles.currentLabel}>{t('leaderboard.currentRank')}</Text>
                <Text style={styles.currentValue}>{currentEntry ? `#${currentEntry.displayRank}` : '-'}</Text>
              </View>
              <View style={styles.currentInfo}>
                <Text style={styles.currentLabel}>{t('leaderboard.xpLabel')}</Text>
                <Text style={styles.currentValue}>{currentEntry?.displayPoints ?? user.points ?? 0}</Text>
              </View>
            </Row>
          </Card>
        </FadeSlideIn>

        <FadeSlideIn delay={60} style={styles.sectionGap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
            {FILTERS.map((item) => (
              <Chip key={item} label={t(`leaderboard.filters.${item}`)} selected={filter === item} onPress={() => setFilter(item)} />
            ))}
          </ScrollView>
        </FadeSlideIn>

        <FadeSlideIn delay={90} style={styles.sectionGap}>
          <SearchInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('leaderboard.searchPlaceholder')}
            onSubmitEditing={() => Keyboard.dismiss()}
          />
        </FadeSlideIn>

        <FadeSlideIn delay={120} style={styles.sectionGap}>
          <Text style={styles.sectionTitle}>{t('leaderboard.topStudents')}</Text>
          <View style={styles.list}>
            {topStudents.map((entry, index) => (
              <StudentRow key={entry.userId} entry={entry} index={index} isCurrentUser={entry.userId === user.id} />
            ))}
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={160}>
          <Text style={styles.sectionTitle}>{t('leaderboard.allStudents')}</Text>
          {filteredEntries.length === 0 ? (
            <EmptyState icon="search-outline" title={t('leaderboard.emptyTitle')} subtitle={t('leaderboard.emptySubtitle')} />
          ) : (
            <View style={styles.list}>
              {filteredEntries.map((entry, index) => (
                <StudentRow key={entry.userId} entry={entry} index={index} isCurrentUser={entry.userId === user.id} />
              ))}
            </View>
          )}
        </FadeSlideIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
  content: { width: '100%', maxWidth: CONTENT_MAX_WIDTH, alignSelf: 'center' },
  sectionGap: { marginBottom: spacing.xl },
  currentCard: { gap: spacing.md },
  currentRow: { alignItems: 'center', gap: spacing.md },
  currentIcon: { width: CURRENT_ICON_SIZE, height: CURRENT_ICON_SIZE, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.warningLight },
  currentInfo: { flex: 1 },
  currentLabel: { fontSize: typography.size.xs, color: colors.subtitle },
  currentValue: { marginTop: spacing.xxs, fontSize: typography.size.xl, fontWeight: typography.weight.bold, color: colors.text },
  filters: { flexDirection: 'row', gap: spacing.sm, paddingRight: spacing.xs },
  sectionTitle: { marginBottom: spacing.sm, fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.text },
  list: { gap: spacing.sm },
  studentCard: { gap: spacing.sm },
  currentUserCard: { borderColor: colors.primary },
  studentRow: { alignItems: 'center', gap: spacing.sm },
  rankBadge: { width: RANK_BADGE_SIZE, height: RANK_BADGE_SIZE, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  rankBadgeTop: { backgroundColor: colors.warningLight },
  rankText: { fontSize: typography.size.sm, fontWeight: typography.weight.bold, color: colors.subtitle },
  rankTextTop: { color: colors.warning },
  studentInfo: { flex: 1 },
  nameRow: { alignItems: 'center', gap: spacing.xs },
  studentName: { flex: 1, fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.text },
  studentMeta: { marginTop: spacing.xxs, fontSize: typography.size.sm, color: colors.subtitle },
});
