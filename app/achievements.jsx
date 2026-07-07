import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import EmptyState from '../components/layout/EmptyState';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Chip from '../components/ui/Chip';
import ProgressBar from '../components/ui/ProgressBar';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import { useLanguage } from '../hooks/useLanguage';
import authService from '../services/authService';
import { colors, radius, spacing, typography } from '../theme';

const FILTERS = ['completed', 'locked'];

function AchievementCard({ achievement, width }) {
  const { t } = useLanguage();
  return (
    <FadeSlideIn>
      <Card style={[styles.achievementCard, !achievement.unlocked && styles.lockedCard, { width }]}>
        <View style={[styles.iconWrapper, achievement.unlocked ? styles.iconUnlocked : styles.iconLocked]}>
          <Ionicons name={achievement.icon} size={28} color={achievement.unlocked ? colors.success : colors.subtitle} />
        </View>
        <Text style={styles.title}>{t(`profile.achievementTitles.${achievement.titleKey}`)}</Text>
        <Badge
          label={achievement.unlocked ? t('profile.unlocked') : t('profile.locked')}
          variant={achievement.unlocked ? 'success' : 'neutral'}
        />
        <ProgressBar progress={achievement.progress ?? 0} height={7} />
        <Text style={styles.progressText}>
          {t('profile.progress', { percent: Math.round((achievement.progress ?? 0) * 100) })}
        </Text>
      </Card>
    </FadeSlideIn>
  );
}

export default function AchievementsScreen() {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const [isLoading, setIsLoading] = useState(true);
  const [achievements, setAchievements] = useState([]);
  const [filter, setFilter] = useState('completed');

  useEffect(() => {
    let isMounted = true;

    async function loadAchievements() {
      setIsLoading(true);
      const result = await authService.getAchievements();
      if (!isMounted) return;
      setAchievements(result);
      setIsLoading(false);
    }

    loadAchievements();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredAchievements = useMemo(
    () => achievements.filter((achievement) => (filter === 'completed' ? achievement.unlocked : !achievement.unlocked)),
    [achievements, filter]
  );

  const columns = width >= 820 ? 3 : 2;
  const contentWidth = Math.min(width, 760) - spacing.lg * 2;
  const cardWidth = (contentWidth - spacing.md * (columns - 1)) / columns;

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <Skeleton height={28} width={180} style={styles.sectionGap} />
        <Skeleton height={44} radius={radius.pill} style={styles.sectionGap} />
        <Skeleton height={180} radius={radius.xl} />
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('profile.achievementsPage.title')} subtitle={t('profile.achievementsPage.subtitle')} showBack />

        <FadeSlideIn delay={30} style={styles.sectionGap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersRow}>
            {FILTERS.map((item) => (
              <Chip
                key={item}
                label={t(`profile.achievementsPage.${item}`)}
                selected={filter === item}
                onPress={() => setFilter(item)}
              />
            ))}
          </ScrollView>
        </FadeSlideIn>

        {filteredAchievements.length === 0 ? (
          <EmptyState icon="trophy-outline" title={t('profile.achievementsPage.empty')} />
        ) : (
          <View style={styles.grid}>
            {filteredAchievements.map((achievement) => (
              <AchievementCard key={achievement.id} achievement={achievement} width={cardWidth} />
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  sectionGap: { marginBottom: spacing.xl },
  filtersRow: { flexDirection: 'row', gap: spacing.sm, paddingRight: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  achievementCard: { minHeight: 190, gap: spacing.sm },
  lockedCard: { opacity: 0.8 },
  iconWrapper: { width: 54, height: 54, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center' },
  iconUnlocked: { backgroundColor: colors.successLight },
  iconLocked: { backgroundColor: colors.background },
  title: { fontSize: typography.size.sm, fontWeight: typography.weight.bold, color: colors.text, minHeight: typography.lineHeight.sm * 2 },
  progressText: { fontSize: typography.size.xs, color: colors.subtitle },
});
