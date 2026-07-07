import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/layout/Screen';
import SectionHeader from '../../components/layout/SectionHeader';
import EmptyState from '../../components/layout/EmptyState';
import Row from '../../components/layout/Row';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Text from '../../components/ui/Text';
import FadeSlideIn from '../../components/ui/FadeSlideIn';
import Skeleton from '../../components/ui/Skeleton';
import { useLanguage } from '../../hooks/useLanguage';
import useProgressStore from '../../store/progressStore';
import aiService from '../../services/aiService';
import { colors, radius, shadows, spacing, typography } from '../../theme';

function resolveText(t, value, fallbackKey) {
  if (value) return value;
  return fallbackKey ? t(fallbackKey) : '';
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function ConversationCard({ conversation }) {
  const { t } = useLanguage();
  const title = resolveText(t, conversation.title, `aiAssistant.conversationTitles.${conversation.titleKey}`);
  const lastMessage = conversation.messages[conversation.messages.length - 1];
  const preview = resolveText(t, lastMessage?.text, lastMessage?.textKey);

  return (
    <Card
      onPress={() => router.push({ pathname: '/ai-chat', params: { conversationId: conversation.id } })}
      style={styles.conversationCard}
      accessibilityRole="button"
    >
      <Row style={styles.conversationTopRow}>
        <View style={styles.conversationIcon}>
          <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
        </View>
        <View style={styles.conversationInfo}>
          <Row style={styles.conversationTitleRow}>
            <Text style={styles.conversationTitle} numberOfLines={1}>
              {title}
            </Text>
            {conversation.pinned && <Ionicons name="pin" size={14} color={colors.warning} />}
          </Row>
          <Text style={styles.conversationPreview} numberOfLines={2}>
            {preview}
          </Text>
        </View>
      </Row>
      <Row style={styles.conversationMetaRow}>
        <Badge label={t(`aiAssistant.activity.${conversation.category}`)} variant="secondary" />
        <Text style={styles.conversationTime}>{formatTime(conversation.updatedAt)}</Text>
      </Row>
    </Card>
  );
}

export default function AiScreen() {
  const { t } = useLanguage();
  const aiConversations = useProgressStore((state) => state.aiConversations);
  const initializeAiConversations = useProgressStore((state) => state.initializeAiConversations);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadAiHome() {
      setIsLoading(true);
      const conversationResult = await aiService.getMockConversations();

      if (!isMounted) return;

      initializeAiConversations(conversationResult);
      setIsLoading(false);
    }

    loadAiHome();

    return () => {
      isMounted = false;
    };
  }, [initializeAiConversations]);

  const sortedConversations = useMemo(
    () =>
      [...aiConversations].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      }),
    [aiConversations]
  );

  const recentConversations = sortedConversations.slice(0, 3);

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={220} radius={radius.xxl} style={styles.sectionGap} />
          <Skeleton height={120} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={180} radius={radius.xl} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <FadeSlideIn delay={30} style={styles.sectionGap}>
          <View style={[styles.heroWrapper, shadows.lg]}>
            <LinearGradient
              colors={[colors.primary, colors.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.hero}
            >
              <Row style={styles.heroTopRow}>
                <Badge label={t('aiAssistant.home.heroEyebrow')} variant="neutral" />
                <View style={styles.heroIllustration} accessibilityLabel={t('aiAssistant.home.illustrationLabel')}>
                  <Ionicons name="sparkles" size={30} color={colors.white} />
                  <View style={styles.heroOrbitSmall} />
                  <View style={styles.heroOrbitLarge} />
                </View>
              </Row>
              <Text style={styles.heroTitle}>{t('aiAssistant.home.title')}</Text>
              <Text style={styles.heroText}>{t('aiAssistant.home.subtitle')}</Text>
              <Button
                title={t('aiAssistant.home.startNewChat')}
                variant="light"
                onPress={() => router.push('/ai-chat')}
                style={styles.heroButton}
              />
            </LinearGradient>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={80} style={styles.sectionGap}>
          <SectionHeader title={t('aiAssistant.home.recentConversations')} />
          {recentConversations.length === 0 ? (
            <EmptyState
              icon="sparkles-outline"
              title={t('aiAssistant.home.emptyTitle')}
              subtitle={t('aiAssistant.home.emptySubtitle')}
              actionLabel={t('aiAssistant.home.startNewChat')}
              onActionPress={() => router.push('/ai-chat')}
            />
          ) : (
            <View style={styles.conversationList}>
              {recentConversations.map((conversation) => (
                <ConversationCard key={conversation.id} conversation={conversation} />
              ))}
            </View>
          )}
          <Button
            title={t('aiAssistant.home.viewAllConversations')}
            variant="outline"
            onPress={() => router.push('/ai-history')}
            style={styles.viewAllButton}
          />
        </FadeSlideIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },
  content: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  heroWrapper: {
    borderRadius: radius.xxl,
    overflow: 'hidden',
  },
  hero: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  heroTopRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroIllustration: {
    width: 88,
    height: 88,
    borderRadius: radius.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  heroOrbitSmall: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  heroOrbitLarge: {
    position: 'absolute',
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  heroTitle: {
    fontSize: typography.size.xxl,
    lineHeight: typography.lineHeight.xxl,
    fontWeight: typography.weight.bold,
    color: colors.white,
  },
  heroText: {
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    color: 'rgba(255,255,255,0.9)',
  },
  heroButton: {
    marginTop: spacing.xs,
  },
  conversationList: {
    gap: spacing.sm,
  },
  conversationCard: {
    gap: spacing.sm,
  },
  conversationTopRow: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  conversationIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondaryLight,
  },
  conversationInfo: {
    flex: 1,
  },
  conversationTitleRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  conversationTitle: {
    flex: 1,
    fontSize: typography.size.sm,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  conversationPreview: {
    marginTop: spacing.xxs,
    fontSize: typography.size.xs,
    lineHeight: typography.lineHeight.xs,
    color: colors.subtitle,
  },
  conversationMetaRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  conversationTime: {
    fontSize: typography.size.xs,
    color: colors.placeholder,
  },
  viewAllButton: {
    marginTop: spacing.md,
  },
});
