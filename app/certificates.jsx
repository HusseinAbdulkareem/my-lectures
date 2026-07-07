import { useEffect, useMemo, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import EmptyState from '../components/layout/EmptyState';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import SearchInput from '../components/ui/SearchInput';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import { useLanguage } from '../hooks/useLanguage';
import authService from '../services/authService';
import { colors, radius, spacing, typography } from '../theme';

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) : '';
}

function CertificateCard({ certificate, layout, width }) {
  const { t } = useLanguage();
  const isList = layout === 'list';

  return (
    <FadeSlideIn>
      <Card style={[styles.certificateCard, isList && styles.certificateListCard, { width }]}>
        <Row style={styles.cardTopRow}>
          <View style={styles.iconWrapper}>
            <Ionicons name={certificate.earned ? 'school-outline' : 'lock-closed-outline'} size={24} color={certificate.earned ? colors.primary : colors.subtitle} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.title}>{t(`profile.certificateTitles.${certificate.titleKey}`)}</Text>
            <Text style={styles.subject}>{t(`profile.subjects.${certificate.subjectKey}`)}</Text>
            {certificate.earned ? (
              <Text style={styles.date}>{formatDate(certificate.completedAt)}</Text>
            ) : (
              <Text style={styles.date}>{t('profile.progress', { percent: Math.round((certificate.progress ?? 0) * 100) })}</Text>
            )}
          </View>
          <Badge label={certificate.earned ? t('profile.unlocked') : t('profile.locked')} variant={certificate.earned ? 'success' : 'neutral'} />
        </Row>
        <Button
          title={t('profile.downloadPlaceholder')}
          variant="outline"
          size="sm"
          disabled={!certificate.earned}
          onPress={() => {}}
        />
      </Card>
    </FadeSlideIn>
  );
}

export default function CertificatesScreen() {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const [isLoading, setIsLoading] = useState(true);
  const [certificates, setCertificates] = useState([]);
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('all');
  const [layout, setLayout] = useState('grid');

  useEffect(() => {
    let isMounted = true;

    async function loadCertificates() {
      setIsLoading(true);
      const result = await authService.getCertificates();
      if (!isMounted) return;
      setCertificates(result);
      setIsLoading(false);
    }

    loadCertificates();

    return () => {
      isMounted = false;
    };
  }, []);

  const subjects = useMemo(
    () => ['all', ...Array.from(new Set(certificates.map((certificate) => certificate.subjectKey)))],
    [certificates]
  );

  const filteredCertificates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return certificates.filter((certificate) => {
      const title = t(`profile.certificateTitles.${certificate.titleKey}`).toLowerCase();
      const subjectLabel = t(`profile.subjects.${certificate.subjectKey}`).toLowerCase();
      const matchesSubject = subject === 'all' || certificate.subjectKey === subject;
      const matchesQuery = !q || title.includes(q) || subjectLabel.includes(q);
      return matchesSubject && matchesQuery;
    });
  }, [certificates, query, subject, t]);

  const contentWidth = Math.min(width, 760) - spacing.lg * 2;
  const columns = width >= 820 && layout === 'grid' ? 2 : 1;
  const cardWidth = columns === 2 ? (contentWidth - spacing.md) / 2 : contentWidth;

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <Skeleton height={28} width={180} style={styles.sectionGap} />
        <Skeleton height={48} radius={radius.md} style={styles.sectionGap} />
        <Skeleton height={170} radius={radius.xl} />
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header
          title={t('profile.certificatesPage.title')}
          subtitle={t('profile.certificatesPage.subtitle')}
          showBack
          right={
            <Row style={styles.layoutToggle}>
              {['grid', 'list'].map((item) => (
                <Chip
                  key={item}
                  label={t(`profile.certificatesPage.${item}`)}
                  selected={layout === item}
                  onPress={() => setLayout(item)}
                />
              ))}
            </Row>
          }
        />

        <FadeSlideIn delay={30} style={styles.sectionGap}>
          <SearchInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('profile.certificatesPage.searchPlaceholder')}
            onSubmitEditing={() => Keyboard.dismiss()}
          />
        </FadeSlideIn>

        <FadeSlideIn delay={60} style={styles.sectionGap}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersRow}>
            {subjects.map((item) => (
              <Chip
                key={item}
                label={item === 'all' ? t('profile.certificatesPage.allSubjects') : t(`profile.subjects.${item}`)}
                selected={subject === item}
                onPress={() => setSubject(item)}
              />
            ))}
          </ScrollView>
        </FadeSlideIn>

        {filteredCertificates.length === 0 ? (
          <EmptyState
            icon="school-outline"
            title={t('profile.certificatesPage.emptyTitle')}
            subtitle={t('profile.certificatesPage.emptySubtitle')}
          />
        ) : (
          <View style={styles.grid}>
            {filteredCertificates.map((certificate) => (
              <CertificateCard key={certificate.id} certificate={certificate} layout={layout} width={cardWidth} />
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
  layoutToggle: { alignItems: 'center', gap: spacing.xs },
  filtersRow: { flexDirection: 'row', gap: spacing.sm, paddingRight: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  certificateCard: { gap: spacing.md },
  certificateListCard: {},
  cardTopRow: { alignItems: 'center', gap: spacing.sm },
  iconWrapper: { width: 48, height: 48, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  cardInfo: { flex: 1 },
  title: { fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.text },
  subject: { marginTop: 2, fontSize: typography.size.sm, color: colors.subtitle },
  date: { marginTop: 2, fontSize: typography.size.xs, color: colors.placeholder },
});
