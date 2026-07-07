import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Checkbox from '../components/ui/Checkbox';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import { useLanguage } from '../hooks/useLanguage';
import useAppStore from '../store/appStore';
import { colors, radius, spacing, typography } from '../theme';

const OPTIONS = [
  { key: 'lecture', labelKey: 'lectures', icon: 'play-circle-outline' },
  { key: 'quiz', labelKey: 'quizzes', icon: 'help-circle-outline' },
  { key: 'subscription', labelKey: 'subscriptionUpdates', icon: 'card-outline' },
  { key: 'announcement', labelKey: 'announcements', icon: 'megaphone-outline' },
];

export default function NotificationSettingsScreen() {
  const { t } = useLanguage();
  const notificationPreferences = useAppStore((state) => state.notificationPreferences);
  const setNotificationPreference = useAppStore((state) => state.setNotificationPreference);

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('settings.notifications')} subtitle={t('settings.notificationSubtitle')} showBack />

        <FadeSlideIn delay={30} style={styles.list}>
          {OPTIONS.map((item) => (
            <Card key={item.key} elevated={false}>
              <Row style={styles.row}>
                <View style={styles.icon}>
                  <Ionicons name={item.icon} size={22} color={colors.primary} />
                </View>
                <Text style={styles.title}>{t(`settings.${item.labelKey}`)}</Text>
                <Checkbox
                  checked={notificationPreferences[item.key]}
                  onChange={(value) => setNotificationPreference(item.key, value)}
                />
              </Row>
            </Card>
          ))}
        </FadeSlideIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  list: { gap: spacing.sm },
  row: { alignItems: 'center', gap: spacing.sm },
  icon: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  title: { flex: 1, fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.text },
});
