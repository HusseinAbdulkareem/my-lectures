import { Alert, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Card from '../components/ui/Card';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import { useLanguage } from '../hooks/useLanguage';
import { colors, radius, spacing, typography } from '../theme';

const ACTIONS = [
  { key: 'contactSupport', icon: 'headset-outline' },
  { key: 'faq', icon: 'help-circle-outline' },
  { key: 'reportProblem', icon: 'warning-outline' },
  { key: 'rateApp', icon: 'star-outline' },
];

export default function SupportScreen() {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width, 720) - spacing.lg * 2;
  const columns = width >= 760 ? 2 : 1;
  const cardWidth = columns === 2 ? (contentWidth - spacing.md) / 2 : contentWidth;

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('settings.supportTitle')} subtitle={t('settings.supportSubtitle')} showBack />
        <View style={styles.grid}>
          {ACTIONS.map((item, index) => (
            <FadeSlideIn key={item.key} delay={index * 40}>
              <Card
                onPress={() => Alert.alert(t(`settings.${item.key}`), t('settings.supportMessage'))}
                style={[styles.supportCard, { width: cardWidth }]}
              >
                <View style={styles.icon}>
                  <Ionicons name={item.icon} size={28} color={colors.primary} />
                </View>
                <Text style={styles.title}>{t(`settings.${item.key}`)}</Text>
                <Text style={styles.subtitle}>{t('settings.supportMessage')}</Text>
              </Card>
            </FadeSlideIn>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
  content: { width: '100%', maxWidth: 720, alignSelf: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  supportCard: { minHeight: 150, gap: spacing.sm },
  icon: { width: 54, height: 54, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  title: { fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.text },
  subtitle: { fontSize: typography.size.sm, lineHeight: typography.lineHeight.sm, color: colors.subtitle },
});
