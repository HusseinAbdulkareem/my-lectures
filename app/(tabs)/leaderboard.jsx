import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import EmptyState from '../../components/layout/EmptyState';
import { useLanguage } from '../../hooks/useLanguage';

export default function LeaderboardScreen() {
  const { t } = useLanguage();

  return (
    <Screen>
      <Header title={t('nav.leaderboard')} />
      <EmptyState icon="trophy-outline" title={t('nav.leaderboard')} subtitle={t('common.comingSoon')} />
    </Screen>
  );
}
