import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import { useLanguage } from '../hooks/useLanguage';
import useAppStore from '../store/appStore';
import { colors, radius, spacing, typography } from '../theme';

const OPTIONS = [
  { key: 'light', icon: 'sunny-outline', enabled: true },
  { key: 'system', icon: 'phone-portrait-outline', enabled: true },
  { key: 'dark', icon: 'moon-outline', enabled: false },
];

export default function AppearanceSettingsScreen() {
  const { t } = useLanguage();
  const appearanceMode = useAppStore((state) => state.appearanceMode);
  const setAppearanceMode = useAppStore((state) => state.setAppearanceMode);

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('settings.appearance')} subtitle={t('settings.appearanceSubtitle')} showBack />

        <FadeSlideIn delay={30} style={styles.list}>
          {OPTIONS.map((item) => {
            const selected = appearanceMode === item.key;
            return (
              <Card
                key={item.key}
                onPress={item.enabled ? () => setAppearanceMode(item.key) : undefined}
                style={[selected && styles.selectedCard, !item.enabled && styles.disabledCard]}
              >
                <Row style={styles.row}>
                  <View style={styles.icon}>
                    <Ionicons name={item.icon} size={22} color={item.enabled ? colors.primary : colors.subtitle} />
                  </View>
                  <Text style={styles.title}>{t(`settings.${item.key}`)}</Text>
                  {selected && <Badge label={t('settings.current')} variant="success" />}
                  {!item.enabled && <Badge label={t('settings.disabled')} variant="neutral" />}
                </Row>
              </Card>
            );
          })}
        </FadeSlideIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  list: { gap: spacing.sm },
  selectedCard: { borderColor: colors.primary },
  disabledCard: { opacity: 0.6 },
  row: { alignItems: 'center', gap: spacing.sm },
  icon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  title: { flex: 1, fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.text },
});
