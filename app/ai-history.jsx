import { useEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import SectionHeader from '../components/layout/SectionHeader';
import EmptyState from '../components/layout/EmptyState';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import SearchInput from '../components/ui/SearchInput';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import { useLanguage } from '../hooks/useLanguage';
import useProgressStore from '../store/progressStore';
import aiService from '../services/aiService';
import { colors, radius, spacing, typography } from '../theme';

function resolveText(t, value, fallbackKey) {
  if (value) return value;
  return fallbackKey ? t(fallbackKey) : '';
}

function resolveMessageText(t, message) {
  if (message?.text) return message.text;
  if (!message?.textKey) return '';
  const key = message.textKey.includes('.') ? message.textKey : `aiAssistant.mockMessages.${message.textKey}`;
  return t(key);
}

function formatDate(value) {
  return new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function HistoryCard({ conversation, onPin, onDelete }) {
  const { t } = useLanguage();
  const title = resolveText(t, conversation.title, `aiAssistant.conversationTitles.${conversation.titleKey}`);
  const lastMessage = conversation.messages[conversation.messages.length - 1];
  const preview = resolveMessageText(t, lastMessage);

  return (
    <Card style={styles.historyCard}>
      <Pressable
        onPress={() => router.push({ pathname: '/ai-chat', params: { conversationId: conversation.id } })}
        accessibilityRole="button"
        style={styles.historyPressArea}
      >
        <Row style={styles.historyTopRow}>
          <View style={styles.historyIcon}>
            <Ionicons name="sparkles-outline" size={22} color={colors.primary} />
          </View>
          <View style={styles.historyInfo}>
            <Row style={styles.titleRow}>
              <Text style={styles.historyTitle} numberOfLines={1}>
                {title}
              </Text>
              {conversation.pinned && <Ionicons name="pin" size={15} color={colors.warning} />}
            </Row>
            <Text style={styles.historyPreview} numberOfLines={2}>
              {preview}
            </Text>
          </View>
        </Row>
      </Pressable>

      <Row style={styles.metaRow}>
        <Row style={styles.badgeRow}>
          <Badge label={t(`aiAssistant.activity.${conversation.category}`)} variant="secondary" />
          <Text style={styles.dateText}>{formatDate(conversation.updatedAt)}</Text>
        </Row>

        <Row style={styles.actionsRow}>
          <Button
            title={conversation.pinned ? t('aiAssistant.history.unpin') : t('aiAssistant.history.pin')}
            size="sm"
            variant="ghost"
            fullWidth={false}
            onPress={() => onPin(conversation.id)}
          />
          <Button
            title={t('aiAssistant.history.delete')}
            size="sm"
            variant="ghost"
            fullWidth={false}
            onPress={() => onDelete(conversation.id)}
          />
        </Row>
      </Row>
    </Card>
  );
}

export default function AiHistoryScreen() {
  const { t } = useLanguage();
  const aiConversations = useProgressStore((state) => state.aiConversations);
  const initializeAiConversations = useProgressStore((state) => state.initializeAiConversations);
  const toggleAiConversationPin = useProgressStore((state) => state.toggleAiConversationPin);
  const deleteAiConversation = useProgressStore((state) => state.deleteAiConversation);

  const [isLoading, setIsLoading] = useState(aiConversations.length === 0);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function hydrateConversations() {
      if (aiConversations.length > 0) {
        setIsLoading(false);
        return;
      }

      const result = await aiService.getMockConversations();
      if (!isMounted) return;
      initializeAiConversations(result);
      setIsLoading(false);
    }

    hydrateConversations();

    return () => {
      isMounted = false;
    };
  }, [aiConversations.length, initializeAiConversations]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...aiConversations]
      .filter((conversation) => {
        if (!q) return true;
        const title = resolveText(t, conversation.title, `aiAssistant.conversationTitles.${conversation.titleKey}`).toLowerCase();
        const messageText = conversation.messages.map((message) => resolveMessageText(t, message)).join(' ').toLowerCase();
        return title.includes(q) || messageText.includes(q);
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });
  }, [aiConversations, query, t]);

  const pinned = filtered.filter((conversation) => conversation.pinned);
  const recent = filtered.filter((conversation) => !conversation.pinned);

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={200} style={styles.sectionGap} />
          <Skeleton height={48} radius={radius.md} style={styles.sectionGap} />
          <Skeleton height={140} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={140} radius={radius.xl} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <Header title={t('aiAssistant.history.title')} subtitle={t('aiAssistant.history.subtitle')} showBack />

        <FadeSlideIn delay={30} style={styles.sectionGap}>
          <SearchInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('aiAssistant.history.searchPlaceholder')}
            onSubmitEditing={() => Keyboard.dismiss()}
          />
        </FadeSlideIn>

        {filtered.length === 0 ? (
          <EmptyState
            icon="chatbubbles-outline"
            title={t('aiAssistant.history.emptyTitle')}
            subtitle={t('aiAssistant.history.emptySubtitle')}
            actionLabel={t('aiAssistant.home.startNewChat')}
            onActionPress={() => router.push('/ai-chat')}
          />
        ) : (
          <>
            {pinned.length > 0 && (
              <FadeSlideIn delay={70} style={styles.sectionGap}>
                <SectionHeader title={t('aiAssistant.history.pinned')} />
                <View style={styles.list}>
                  {pinned.map((conversation) => (
                    <HistoryCard
                      key={conversation.id}
                      conversation={conversation}
                      onPin={toggleAiConversationPin}
                      onDelete={deleteAiConversation}
                    />
                  ))}
                </View>
              </FadeSlideIn>
            )}

            <FadeSlideIn delay={110} style={styles.sectionGapLast}>
              <SectionHeader title={t('aiAssistant.history.recent')} />
              <View style={styles.list}>
                {recent.map((conversation) => (
                  <HistoryCard
                    key={conversation.id}
                    conversation={conversation}
                    onPin={toggleAiConversationPin}
                    onDelete={deleteAiConversation}
                  />
                ))}
              </View>
            </FadeSlideIn>
          </>
        )}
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
  list: {
    gap: spacing.sm,
  },
  historyCard: {
    gap: spacing.sm,
  },
  historyPressArea: {
    minHeight: 72,
  },
  historyTopRow: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  historyIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  historyInfo: {
    flex: 1,
  },
  titleRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  historyTitle: {
    flex: 1,
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  historyPreview: {
    marginTop: spacing.xxs,
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    color: colors.subtitle,
  },
  metaRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  badgeRow: {
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  dateText: {
    fontSize: typography.size.xs,
    color: colors.placeholder,
  },
  actionsRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
});
