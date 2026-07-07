import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
import EmptyState from '../../components/layout/EmptyState';
import { useLanguage } from '../../hooks/useLanguage';

export default function SubjectsScreen() {
  const { t } = useLanguage();

  return (
    <Screen>
      <Header title={t('nav.subjects')} />
      <EmptyState icon="book-outline" title={t('nav.subjects')} subtitle={t('common.comingSoon')} />
    </Screen>
  );
}
