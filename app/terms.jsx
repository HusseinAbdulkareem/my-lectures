import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Card from '../components/ui/Card';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import { useLanguage } from '../hooks/useLanguage';
import { colors, radius, spacing, typography } from '../theme';

export default function TermsScreen() {
  const { t } = useLanguage();

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('settings.termsTitle')} subtitle={t('settings.termsSubtitle')} showBack />
        <FadeSlideIn delay={30}>
          <Card style={styles.card}>
            <View style={styles.icon}>
              <Ionicons name="document-text-outline" size={30} color={colors.primary} />
            </View>
            <Text style={styles.title}>{t('settings.termsTitle')}</Text>
            <Text style={styles.body}>{t('settings.termsBody')}</Text>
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
  icon: { width: 70, height: 70, borderRadius: radius.xl, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  title: { fontSize: typography.size.lg, fontWeight: typography.weight.bold, color: colors.text, textAlign: 'center' },
  body: { fontSize: typography.size.base, lineHeight: typography.lineHeight.base, color: colors.subtitle, textAlign: 'center' },
});
