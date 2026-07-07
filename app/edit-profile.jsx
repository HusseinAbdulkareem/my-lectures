import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import { useLanguage } from '../hooks/useLanguage';
import useAuthStore from '../store/authStore';
import authService from '../services/authService';
import { colors, radius, spacing, typography } from '../theme';

export default function EditProfileScreen() {
  const { t } = useLanguage();
  const authUser = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', avatar: null });

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      setIsLoading(true);
      const profile = await authService.getProfile();
      if (!isMounted) return;
      setForm({ ...profile, ...(authUser ?? {}) });
      setIsLoading(false);
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [authUser]);

  const handleSave = async () => {
    setIsSaving(true);
    const updated = await authService.updateProfile(form);
    updateProfile(updated);
    setSaved(true);
    setIsSaving(false);
  };

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <Skeleton height={28} width={180} style={styles.sectionGap} />
        <Skeleton height={360} radius={radius.xl} />
      </Screen>
    );
  }

  return (
    <Screen scroll keyboardAvoiding contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('profile.edit.title')} subtitle={t('profile.edit.subtitle')} showBack />

        <FadeSlideIn delay={30}>
          <Card style={styles.formCard}>
            <View style={styles.avatarBlock}>
              <Avatar name={form.name} uri={form.avatar} size={96} />
              <Row style={styles.avatarPlaceholder}>
                <Ionicons name="camera-outline" size={18} color={colors.primary} />
                <Text style={styles.avatarText}>{t('profile.edit.avatar')}</Text>
              </Row>
            </View>

            <Input
              label={t('profile.edit.name')}
              value={form.name}
              onChangeText={(name) => setForm((state) => ({ ...state, name }))}
              placeholder={t('profile.edit.namePlaceholder')}
              icon="person-outline"
            />
            <Input
              label={t('profile.edit.email')}
              value={form.email}
              onChangeText={(email) => setForm((state) => ({ ...state, email }))}
              placeholder={t('profile.edit.emailPlaceholder')}
              keyboardType="email-address"
              autoCapitalize="none"
              icon="mail-outline"
            />
            <Input
              label={t('profile.edit.phone')}
              value={form.phone}
              onChangeText={(phone) => setForm((state) => ({ ...state, phone }))}
              placeholder={t('profile.edit.phonePlaceholder')}
              keyboardType="phone-pad"
              icon="call-outline"
            />

            {saved && <Text style={styles.savedText}>{t('profile.edit.saved')}</Text>}

            <Button title={t('profile.edit.save')} loading={isSaving} onPress={handleSave} />
          </Card>
        </FadeSlideIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center' },
  sectionGap: { marginBottom: spacing.xl },
  formCard: { gap: spacing.md },
  avatarBlock: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  avatarPlaceholder: { alignItems: 'center', gap: spacing.xs },
  avatarText: { fontSize: typography.size.sm, fontWeight: typography.weight.semibold, color: colors.primary },
  savedText: { fontSize: typography.size.sm, color: colors.success, textAlign: 'center' },
});
