import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import SectionHeader from '../components/layout/SectionHeader';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import { useLanguage } from '../hooks/useLanguage';
import useAuthStore from '../store/authStore';
import authService from '../services/authService';
import { colors, radius, shadows, spacing, typography } from '../theme';

function formatDate(value) {
  return new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function SubscriptionDetailsScreen() {
  const { t } = useLanguage();
  const activateSubscription = useAuthStore((state) => state.activateSubscription);
  const [isLoading, setIsLoading] = useState(true);
  const [subscription, setSubscription] = useState(null);
  const [code, setCode] = useState('');
  const [activated, setActivated] = useState(false);
  const [isActivating, setIsActivating] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadSubscription() {
      setIsLoading(true);
      const result = await authService.getSubscriptionDetails();
      if (!isMounted) return;
      setSubscription(result);
      setIsLoading(false);
    }

    loadSubscription();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleActivate = async () => {
    setIsActivating(true);
    const result = await authService.activateSubscriptionCode(code);
    if (result.success) {
      activateSubscription();
      setSubscription(result.subscription);
      setActivated(true);
      setCode('');
    }
    setIsActivating(false);
  };

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <Skeleton height={28} width={180} style={styles.sectionGap} />
        <Skeleton height={220} radius={radius.xxl} style={styles.sectionGap} />
        <Skeleton height={180} radius={radius.xl} />
      </Screen>
    );
  }

  return (
    <Screen scroll keyboardAvoiding contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('profile.subscriptionDetails.title')} subtitle={t('profile.subscriptionDetails.subtitle')} showBack />

        <FadeSlideIn delay={30} style={styles.sectionGap}>
          <View style={[styles.heroWrapper, shadows.lg]}>
            <LinearGradient colors={[colors.primary, colors.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
              <Row style={styles.heroTopRow}>
                <View style={styles.heroIcon}>
                  <Ionicons name="star-outline" size={28} color={colors.white} />
                </View>
                <Badge label={t('profile.premium')} variant="neutral" />
              </Row>
              <Text style={styles.heroTitle}>{t(`profile.subscriptionDetails.${subscription.planKey}`)}</Text>
              <Text style={styles.heroMeta}>{t('profile.activationDate', { date: formatDate(subscription.activatedAt) })}</Text>
              <Text style={styles.heroMeta}>{t('profile.expirationDate', { date: formatDate(subscription.expiresAt) })}</Text>
              <Text style={styles.heroMeta}>{t('profile.remainingDays', { count: subscription.remainingDays })}</Text>
            </LinearGradient>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={70} style={styles.sectionGap}>
          <SectionHeader title={t('profile.subscriptionDetails.benefits')} />
          <Card style={styles.benefitsCard}>
            {subscription.benefits.map((benefit) => (
              <Row key={benefit} style={styles.benefitRow}>
                <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
                <Text style={styles.benefitText}>{t(`profile.subscriptionDetails.${benefit}`)}</Text>
              </Row>
            ))}
          </Card>
        </FadeSlideIn>

        <FadeSlideIn delay={110}>
          <SectionHeader title={t('profile.subscriptionDetails.activateCode')} />
          <Card style={styles.activateCard}>
            <Input
              value={code}
              onChangeText={setCode}
              placeholder={t('profile.subscriptionDetails.codePlaceholder')}
              icon="key-outline"
              autoCapitalize="characters"
            />
            {activated && <Text style={styles.activatedText}>{t('profile.subscriptionDetails.activated')}</Text>}
            <Button
              title={t('profile.subscriptionDetails.activate')}
              loading={isActivating}
              disabled={!code.trim()}
              onPress={handleActivate}
            />
          </Card>
        </FadeSlideIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xxl },
  content: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  sectionGap: { marginBottom: spacing.xl },
  heroWrapper: { borderRadius: radius.xxl, overflow: 'hidden' },
  hero: { padding: spacing.lg, gap: spacing.sm },
  heroTopRow: { alignItems: 'center', justifyContent: 'space-between' },
  heroIcon: { width: 54, height: 54, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.2)' },
  heroTitle: { fontSize: typography.size.xl, fontWeight: typography.weight.bold, color: colors.white },
  heroMeta: { fontSize: typography.size.sm, color: 'rgba(255,255,255,0.88)' },
  benefitsCard: { gap: spacing.sm },
  benefitRow: { alignItems: 'center', gap: spacing.sm },
  benefitText: { flex: 1, fontSize: typography.size.sm, color: colors.text },
  activateCard: { gap: spacing.md },
  activatedText: { fontSize: typography.size.sm, color: colors.success, textAlign: 'center' },
});
