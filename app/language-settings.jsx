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
import { colors, radius, spacing, typography } from '../theme';

export default function LanguageSettingsScreen() {
  const { t, language, languages, setLanguage } = useLanguage();

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('settings.language')} subtitle={t('settings.languageSubtitle')} showBack />

        <FadeSlideIn delay={30} style={styles.list}>
          {Object.values(languages).map((item) => {
            const selected = item.code === language;
            return (
              <Card key={item.code} onPress={() => setLanguage(item.code)} style={selected && styles.selectedCard}>
                <Row style={styles.row}>
                  <View style={styles.icon}>
                    <Ionicons name="language-outline" size={22} color={colors.primary} />
                  </View>
                  <View style={styles.info}>
                    <Text style={styles.title}>{item.label}</Text>
                    <Text style={styles.subtitle}>{item.code.toUpperCase()}</Text>
                  </View>
                  {selected && <Badge label={t('settings.current')} variant="success" />}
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
  row: { alignItems: 'center', gap: spacing.sm },
  icon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  info: { flex: 1 },
  title: { fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.text },
  subtitle: { marginTop: 2, fontSize: typography.size.xs, color: colors.subtitle },
});
