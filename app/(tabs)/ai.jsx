import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import EmptyState from '../../components/layout/EmptyState';
import { useLanguage } from '../../hooks/useLanguage';

export default function AiScreen() {
  const { t } = useLanguage();

  return (
    <Screen>
      <Header title={t('nav.ai')} />
      <EmptyState icon="sparkles-outline" title={t('nav.ai')} subtitle={t('common.comingSoon')} />
    </Screen>
  );
}
