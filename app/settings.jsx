import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import SectionHeader from '../components/layout/SectionHeader';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Checkbox from '../components/ui/Checkbox';
import Chip from '../components/ui/Chip';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import { useLanguage } from '../hooks/useLanguage';
import useAppStore from '../store/appStore';
import useAuthStore from '../store/authStore';
import { colors, radius, spacing, typography } from '../theme';

function SettingItem({ icon, title, subtitle, badge, onPress, right }) {
  return (
    <Card onPress={onPress} elevated={false} style={styles.settingItem} accessibilityRole={onPress ? 'button' : undefined}>
      <Row style={styles.itemRow}>
        <View style={styles.itemIcon}>
          <Ionicons name={icon} size={20} color={colors.primary} />
        </View>
        <View style={styles.itemText}>
          <Row style={styles.titleRow}>
            <Text style={styles.itemTitle}>{title}</Text>
            {badge && <Badge label={badge} variant="neutral" />}
          </Row>
          {subtitle && <Text style={styles.itemSubtitle}>{subtitle}</Text>}
        </View>
        {right ?? (onPress && <Ionicons name="chevron-forward" size={18} color={colors.subtitle} />)}
      </Row>
    </Card>
  );
}

function SettingsSection({ title, children, delay }) {
  return (
    <FadeSlideIn delay={delay} style={styles.sectionGap}>
      <SectionHeader title={title} />
      <View style={styles.sectionList}>{children}</View>
    </FadeSlideIn>
  );
}

export default function SettingsScreen() {
  const { t } = useLanguage();
  const appearanceMode = useAppStore((state) => state.appearanceMode);
  const autoPlayVideos = useAppStore((state) => state.autoPlayVideos);
  const setAutoPlayVideos = useAppStore((state) => state.setAutoPlayVideos);
  const videoQuality = useAppStore((state) => state.videoQuality);
  const setVideoQuality = useAppStore((state) => state.setVideoQuality);
  const quizPreferences = useAppStore((state) => state.quizPreferences);
  const setQuizPreference = useAppStore((state) => state.setQuizPreference);
  const logout = useAuthStore((state) => state.logout);

  const showPlaceholder = (title, message) => Alert.alert(title, message);
  const handleLogout = () => {
    Alert.alert(t('profile.logoutTitle'), t('profile.logoutMessage'), [
      { text: t('profile.cancel'), style: 'cancel' },
      {
        text: t('profile.confirmLogout'),
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/welcome');
        },
      },
    ]);
  };

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('settings.title')} subtitle={t('settings.subtitle')} showBack />

        <SettingsSection title={t('settings.account')} delay={30}>
          <SettingItem icon="person-outline" title={t('settings.editProfile')} onPress={() => router.push('/edit-profile')} />
          <SettingItem icon="star-outline" title={t('settings.subscription')} onPress={() => router.push('/subscription-details')} />
          <SettingItem
            icon="lock-closed-outline"
            title={t('settings.changePassword')}
            onPress={() => showPlaceholder(t('settings.changePassword'), t('settings.changePasswordSoon'))}
          />
          <SettingItem icon="log-out-outline" title={t('profile.logout')} onPress={handleLogout} />
        </SettingsSection>

        <SettingsSection title={t('settings.application')} delay={70}>
          <SettingItem icon="language-outline" title={t('settings.language')} onPress={() => router.push('/language-settings')} />
          <SettingItem
            icon="color-palette-outline"
            title={t('settings.appearance')}
            badge={t(`settings.${appearanceMode}`)}
            onPress={() => router.push('/appearance-settings')}
          />
          <SettingItem icon="notifications-outline" title={t('settings.notifications')} onPress={() => router.push('/notification-settings')} />
        </SettingsSection>

        <SettingsSection title={t('settings.learning')} delay={110}>
          <SettingItem
            icon="download-outline"
            title={t('settings.downloadPreferences')}
            onPress={() => showPlaceholder(t('settings.downloadPreferences'), t('settings.downloadPreferencesSoon'))}
          />
          <SettingItem
            icon="play-circle-outline"
            title={t('settings.autoPlayVideos')}
            right={<Checkbox checked={autoPlayVideos} onChange={setAutoPlayVideos} />}
          />
          <Card elevated={false} style={styles.settingItem}>
            <Text style={styles.inlineTitle}>{t('settings.videoQuality')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {['auto', 'high', 'medium', 'low'].map((quality) => (
                <Chip
                  key={quality}
                  label={t(`settings.quality${quality[0].toUpperCase()}${quality.slice(1)}`)}
                  selected={videoQuality === quality}
                  onPress={() => setVideoQuality(quality)}
                />
              ))}
            </ScrollView>
          </Card>
          <Card elevated={false} style={styles.settingItem}>
            <Text style={styles.inlineTitle}>{t('settings.quizPreferences')}</Text>
            <Checkbox
              label={t('settings.showTimer')}
              checked={quizPreferences.showTimer}
              onChange={(value) => setQuizPreference('showTimer', value)}
            />
            <Checkbox
              label={t('settings.instantFeedback')}
              checked={quizPreferences.instantFeedback}
              onChange={(value) => setQuizPreference('instantFeedback', value)}
            />
          </Card>
        </SettingsSection>

        <SettingsSection title={t('settings.legal')} delay={150}>
          <SettingItem icon="shield-checkmark-outline" title={t('settings.privacy')} onPress={() => router.push('/privacy')} />
          <SettingItem icon="document-text-outline" title={t('settings.terms')} onPress={() => router.push('/terms')} />
        </SettingsSection>

        <SettingsSection title={t('settings.supportSection')} delay={190}>
          <SettingItem icon="help-buoy-outline" title={t('settings.support')} onPress={() => router.push('/support')} />
          <SettingItem icon="information-circle-outline" title={t('settings.about')} onPress={() => router.push('/about')} />
        </SettingsSection>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  sectionGap: { marginBottom: spacing.xl },
  sectionList: { gap: spacing.sm },
  settingItem: { gap: spacing.sm },
  itemRow: { alignItems: 'center', gap: spacing.sm },
  itemIcon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryLight },
  itemText: { flex: 1 },
  titleRow: { alignItems: 'center', gap: spacing.xs },
  itemTitle: { flex: 1, fontSize: typography.size.base, fontWeight: typography.weight.semibold, color: colors.text },
  itemSubtitle: { marginTop: 2, fontSize: typography.size.xs, color: colors.subtitle },
  inlineTitle: { fontSize: typography.size.base, fontWeight: typography.weight.bold, color: colors.text },
  chipRow: { flexDirection: 'row', gap: spacing.sm, paddingTop: spacing.xs },
});
