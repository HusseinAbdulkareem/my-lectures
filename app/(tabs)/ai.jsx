import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../../components/layout/Screen';
import Header from '../../components/layout/Header';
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

function resolvePromptLabel(t, item) {
  const promptKey = `aiAssistant.prompts.${item.key}`;
  const promptLabel = t(promptKey);
  if (promptLabel !== promptKey) return promptLabel;
  return t(`aiAssistant.quickActions.${item.key}`);
}

function PromptCard({ item, onPress, width }) {
  const { t } = useLanguage();
  const label = resolvePromptLabel(t, item);

  return (
    <Card onPress={() => onPress(item, label)} style={[styles.promptCard, { width }]} accessibilityRole="button">
      <Row style={styles.promptRow}>
        <View style={styles.promptIcon}>
          <Ionicons name={item.icon} size={20} color={colors.primary} />
        </View>
        <Text style={styles.promptLabel} numberOfLines={2}>
          {label}
        </Text>
      </Row>
    </Card>
  );
}

function ConversationCard({ conversation, compact = false }) {
  const { t } = useLanguage();
  const title = resolveText(t, conversation.title, `aiAssistant.conversationTitles.${conversation.titleKey}`);
  const lastMessage = conversation.messages[conversation.messages.length - 1];
  const preview = resolveText(t, lastMessage?.text, lastMessage?.textKey);

  return (
    <Card
      onPress={() => router.push({ pathname: '/ai-chat', params: { conversationId: conversation.id } })}
      style={compact ? styles.compactConversationCard : styles.conversationCard}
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
          <Text style={styles.conversationPreview} numberOfLines={compact ? 1 : 2}>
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
  const { width } = useWindowDimensions();
  const aiConversations = useProgressStore((state) => state.aiConversations);
  const initializeAiConversations = useProgressStore((state) => state.initializeAiConversations);
  const saveAiConversation = useProgressStore((state) => state.saveAiConversation);

  const [isLoading, setIsLoading] = useState(true);
  const [prompts, setPrompts] = useState([]);
  const [quickActions, setQuickActions] = useState([]);

  useEffect(() => {
    let isMounted = true;

    async function loadAiHome() {
      setIsLoading(true);
      const [promptResult, actionResult, conversationResult] = await Promise.all([
        aiService.getSuggestedPrompts(),
        aiService.getQuickActions(),
        aiService.getMockConversations(),
      ]);

      if (!isMounted) return;

      initializeAiConversations(conversationResult);
      setPrompts(promptResult);
      setQuickActions(actionResult);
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
  const recentActivity = sortedConversations.slice(0, 4);
  const promptColumns = width >= 760 ? 3 : 2;
  const contentWidth = Math.min(width, 720) - spacing.lg * 2;
  const promptWidth = (contentWidth - spacing.sm * (promptColumns - 1)) / promptColumns;

  const startPrompt = async (item, label) => {
    const conversation = await aiService.createConversationFromPrompt({ ...item, label });
    saveAiConversation(conversation);
    router.push({ pathname: '/ai-chat', params: { conversationId: conversation.id } });
  };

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
        <Header
          title={t('aiAssistant.home.title')}
          subtitle={t('aiAssistant.home.subtitle')}
          right={
            <Pressable
              onPress={() => router.push('/ai-history')}
              hitSlop={8}
              style={styles.historyButton}
              accessibilityRole="button"
              accessibilityLabel={t('aiAssistant.home.viewHistory')}
            >
              <Ionicons name="time-outline" size={18} color={colors.text} />
            </Pressable>
          }
        />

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
          <SectionHeader title={t('aiAssistant.home.suggestedPrompts')} />
          <View style={styles.promptGrid}>
            {prompts.map((item) => (
              <PromptCard key={item.id} item={item} onPress={startPrompt} width={promptWidth} />
            ))}
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={120} style={styles.sectionGap}>
          <SectionHeader
            title={t('aiAssistant.home.quickActions')}
            actionLabel={t('aiAssistant.home.viewHistory')}
            onActionPress={() => router.push('/ai-history')}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickList}>
            {quickActions.map((item) => (
              <PromptCard key={item.id} item={item} onPress={startPrompt} width={180} />
            ))}
          </ScrollView>
        </FadeSlideIn>

        <FadeSlideIn delay={160} style={styles.sectionGap}>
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
        </FadeSlideIn>

        <FadeSlideIn delay={200} style={styles.sectionGapLast}>
          <SectionHeader title={t('aiAssistant.home.recentActivity')} />
          <View style={styles.activityList}>
            {recentActivity.map((conversation) => (
              <ConversationCard key={`activity-${conversation.id}`} conversation={conversation} compact />
            ))}
          </View>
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
  sectionGapLast: {
    marginBottom: spacing.md,
  },
  historyButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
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
  promptGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  promptCard: {
    minHeight: 88,
  },
  promptRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  promptIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  promptLabel: {
    flex: 1,
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
  quickList: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingRight: spacing.xs,
  },
  conversationList: {
    gap: spacing.sm,
  },
  activityList: {
    gap: spacing.sm,
  },
  conversationCard: {
    gap: spacing.sm,
  },
  compactConversationCard: {
    gap: spacing.xs,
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
});
