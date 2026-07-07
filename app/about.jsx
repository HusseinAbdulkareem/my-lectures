import { StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import { useLanguage } from '../hooks/useLanguage';
import { colors, radius, spacing, typography } from '../theme';

function InfoRow({ label, value }) {
  return (
    <Row style={styles.infoRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </Row>
  );
}

export default function AboutScreen() {
  const { t } = useLanguage();
  const version = Constants.expoConfig?.version ?? Constants.manifest?.version ?? t('settings.notAvailable');
  const buildNumber = Constants.expoConfig?.ios?.buildNumber ?? Constants.expoConfig?.android?.versionCode ?? version;

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('settings.aboutTitle')} subtitle={t('settings.aboutSubtitle')} showBack />

        <FadeSlideIn delay={30}>
          <Card style={styles.card}>
            <View style={styles.icon}>
              <Ionicons name="medical-outline" size={34} color={colors.primary} />
            </View>
            <Text style={styles.appName}>{t('common.appName')}</Text>
            <Badge label={t('settings.licenseValue')} variant="primary" />

            <View style={styles.infoList}>
              <InfoRow label={t('settings.appVersion')} value={version} />
              <InfoRow label={t('settings.buildNumber')} value={`${buildNumber}`} />
              <InfoRow label={t('settings.developer')} value={t('settings.developerName')} />
              <InfoRow label={t('settings.license')} value={t('settings.licenseValue')} />
            </View>
          </Card>
        </FadeSlideIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  card: { alignItems: 'center', gap: spacing.md },
  icon: { width: 76, height: 76, borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  appName: { fontSize: typography.size.xl, fontWeight: typography.weight.bold, color: colors.text, textAlign: 'center' },
  infoList: { width: '100%', gap: spacing.sm, marginTop: spacing.sm },
  infoRow: { alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  label: { fontSize: typography.size.sm, color: colors.subtitle },
  value: { fontSize: typography.size.sm, fontWeight: typography.weight.semibold, color: colors.text },
});
