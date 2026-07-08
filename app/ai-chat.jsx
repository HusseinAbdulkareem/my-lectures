import { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import EmptyState from '../components/layout/EmptyState';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import IconButton from '../components/ui/IconButton';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import Skeleton from '../components/ui/Skeleton';
import { useLanguage } from '../hooks/useLanguage';
import useProgressStore from '../store/progressStore';
import aiService from '../services/aiService';
import { colors, radius, shadows, spacing, typography } from '../theme';

function resolveMessageText(t, message) {
  if (message?.text) return message.text;
  if (!message?.textKey) return '';
  const key = message.textKey.includes('.') ? message.textKey : `aiAssistant.mockMessages.${message.textKey}`;
  return t(key);
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function MarkdownText({ text, style }) {
  const lines = text.split('\n');

  return (
    <View style={styles.markdownBlock}>
      {lines.map((line, index) => {
        const isBullet = line.trim().startsWith('- ');
        const isNumbered = /^\d+\./.test(line.trim());
        const cleanLine = isBullet ? line.trim().slice(2) : line;

        if (!line.trim()) {
          return <View key={`space-${index}`} style={styles.markdownSpace} />;
        }

        if (isBullet || isNumbered) {
          return (
            <Row key={`${line}-${index}`} style={styles.markdownRow}>
              <Text style={[styles.markdownBullet, style]}>{isBullet ? '•' : line.trim().split('.')[0]}</Text>
              <Text style={[styles.messageBulletText, style]}>{isNumbered ? line.trim().replace(/^\d+\.\s*/, '') : cleanLine}</Text>
            </Row>
          );
        }

        return (
          <Text key={`${line}-${index}`} style={[styles.messageText, style]}>
            {line}
          </Text>
        );
      })}
    </View>
  );
}

function TypingDots() {
  const { t } = useLanguage();
  const dotOne = useSharedValue(0.35);
  const dotTwo = useSharedValue(0.35);
  const dotThree = useSharedValue(0.35);

  useEffect(() => {
    const animation = withRepeat(withSequence(withTiming(1, { duration: 350 }), withTiming(0.35, { duration: 350 })), -1, true);
    dotOne.value = animation;
    dotTwo.value = withDelay(120, animation);
    dotThree.value = withDelay(240, animation);
  }, []);

  const firstStyle = useAnimatedStyle(() => ({ opacity: dotOne.value }));
  const secondStyle = useAnimatedStyle(() => ({ opacity: dotTwo.value }));
  const thirdStyle = useAnimatedStyle(() => ({ opacity: dotThree.value }));

  return (
    <Row style={styles.typingDots} accessibilityLabel={t('aiAssistant.chat.typingIndicator')}>
      <Animated.View style={[styles.typingDot, firstStyle]} />
      <Animated.View style={[styles.typingDot, secondStyle]} />
      <Animated.View style={[styles.typingDot, thirdStyle]} />
    </Row>
  );
}

function MessageBubble({ message, onCopy, onRegenerate, copied }) {
  const { t, isRTL } = useLanguage();
  const isUser = message.role === 'user';
  const entrance = useSharedValue(0);

  useEffect(() => {
    entrance.value = withTiming(1, { duration: 260 });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: entrance.value,
    transform: [{ translateY: (1 - entrance.value) * spacing.sm }],
  }));

  const text = resolveMessageText(t, message);

  return (
    <Animated.View style={[animatedStyle, styles.messageWrapper, isUser && styles.userMessageWrapper]}>
      <View
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.aiBubble,
          { alignSelf: isUser ? (isRTL ? 'flex-start' : 'flex-end') : isRTL ? 'flex-end' : 'flex-start' },
        ]}
      >
        {!isUser && (
          <Row style={styles.aiLabelRow}>
            <Ionicons name="sparkles" size={14} color={colors.primary} />
            <Text style={styles.aiLabel}>{t('aiAssistant.chat.title')}</Text>
          </Row>
        )}
        <MarkdownText text={text} style={isUser ? styles.userMessageText : styles.aiMessageText} />
        <Row style={styles.messageMetaRow}>
          <Text style={[styles.messageTime, isUser && styles.userMessageTime]}>{formatTime(message.createdAt)}</Text>
          {!isUser && (
            <Row style={styles.messageActions}>
              <Pressable onPress={() => onCopy(message)} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('aiAssistant.chat.copy')}>
                <Text style={styles.messageActionText}>{copied ? t('aiAssistant.chat.copied') : t('aiAssistant.chat.copy')}</Text>
              </Pressable>
              <Pressable onPress={() => onRegenerate(message)} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('aiAssistant.chat.regenerate')}>
                <Text style={styles.messageActionText}>{t('aiAssistant.chat.regenerate')}</Text>
              </Pressable>
            </Row>
          )}
        </Row>
      </View>
    </Animated.View>
  );
}

export default function AiChatScreen() {
  const { t, isRTL } = useLanguage();
  const { conversationId } = useLocalSearchParams();
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const aiConversations = useProgressStore((state) => state.aiConversations);
  const aiCopiedMessageId = useProgressStore((state) => state.aiCopiedMessageId);
  const initializeAiConversations = useProgressStore((state) => state.initializeAiConversations);
  const saveAiConversation = useProgressStore((state) => state.saveAiConversation);
  const appendAiMessage = useProgressStore((state) => state.appendAiMessage);
  const replaceAiMessage = useProgressStore((state) => state.replaceAiMessage);
  const markAiMessageCopied = useProgressStore((state) => state.markAiMessageCopied);

  const [isLoading, setIsLoading] = useState(Boolean(conversationId));
  const [activeConversationId, setActiveConversationId] = useState(conversationId ?? null);
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function hydrateConversations() {
      if (!conversationId) return;
      const result = await aiService.getMockConversations();
      if (!isMounted) return;
      initializeAiConversations(result);
      setIsLoading(false);
    }

    hydrateConversations();

    return () => {
      isMounted = false;
    };
  }, [conversationId, initializeAiConversations]);

  const conversation = useMemo(
    () => aiConversations.find((item) => item.id === activeConversationId) ?? null,
    [aiConversations, activeConversationId]
  );

  const headerTitle = conversation?.title
    ? conversation.title
    : conversation?.titleKey
    ? t(`aiAssistant.conversationTitles.${conversation.titleKey}`)
    : t('aiAssistant.chat.title');

  useEffect(() => {
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  }, [conversation?.messages.length, isTyping]);

  const messages = conversation?.messages ?? [];
  const canSend = draft.trim().length > 0 && !isTyping;

  const ensureConversation = (firstMessage) => {
    if (activeConversationId) return activeConversationId;
    const createdAt = new Date().toISOString();
    const id = `ai-conv-${Date.now()}`;
    saveAiConversation({
      id,
      title: firstMessage.slice(0, 42),
      category: 'explanation',
      pinned: false,
      createdAt,
      updatedAt: createdAt,
      messages: [],
    });
    setActiveConversationId(id);
    return id;
  };

  const handleSend = async () => {
    const text = draft.trim();
    if (!text || isTyping) return;
    const targetConversationId = ensureConversation(text);
    const userMessage = {
      id: `ai-msg-user-${Date.now()}`,
      role: 'user',
      text,
      createdAt: new Date().toISOString(),
    };

    appendAiMessage(targetConversationId, userMessage);
    setDraft('');
    setIsTyping(true);

    const response = await aiService.askTutor(text);
    appendAiMessage(targetConversationId, response);
    setIsTyping(false);
  };

  const handleCopy = (message) => {
    const text = resolveMessageText(t, message);
    globalThis.navigator?.clipboard?.writeText?.(text);
    markAiMessageCopied(message.id);
  };

  const handleRegenerate = async (message) => {
    if (!conversation || isTyping) return;
    setIsTyping(true);
    const response = await aiService.regenerateResponse(message);
    replaceAiMessage(conversation.id, message.id, response);
    setIsTyping(false);
  };

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <Skeleton height={28} width={180} style={styles.sectionGap} />
        <Skeleton height={120} radius={radius.xl} style={styles.sectionGap} />
        <Skeleton height={160} radius={radius.xl} />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          <View style={styles.headerPad}>
            <Header
              title={headerTitle}
              showBack
              right={
                <Button
                  title={t('aiAssistant.chat.newChat')}
                  size="sm"
                  variant="outline"
                  fullWidth={false}
                  onPress={() => {
                    setActiveConversationId(null);
                    setDraft('');
                    router.replace('/ai-chat');
                  }}
                />
              }
            />
          </View>

          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.messagesContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {messages.length === 0 ? (
              <FadeSlideIn>
                <EmptyState
                  icon="sparkles-outline"
                  title={t('aiAssistant.chat.emptyTitle')}
                  subtitle={t('aiAssistant.chat.emptySubtitle')}
                />
              </FadeSlideIn>
            ) : (
              messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  copied={aiCopiedMessageId === message.id}
                  onCopy={handleCopy}
                  onRegenerate={handleRegenerate}
                />
              ))
            )}

            {isTyping && (
              <FadeSlideIn style={styles.typingCardWrapper}>
                <Card style={styles.typingCard}>
                  <Row style={styles.typingRow}>
                    <TypingDots />
                    <Text style={styles.typingText}>{t('aiAssistant.chat.typing')}</Text>
                  </Row>
                  <Text style={styles.streamingText}>{t('aiAssistant.chat.streaming')}</Text>
                </Card>
              </FadeSlideIn>
            )}
          </ScrollView>

          <View style={[styles.inputShell, shadows.md]}>
            <Row style={styles.inputToolbar}>
              <IconButton icon="mic-outline" size="sm" accessibilityLabel={t('aiAssistant.chat.voice')} onPress={() => inputRef.current?.focus()} />
              <IconButton icon="attach-outline" size="sm" accessibilityLabel={t('aiAssistant.chat.attach')} onPress={() => inputRef.current?.focus()} />
              <View style={styles.inputWrapper}>
                <TextInput
                  ref={inputRef}
                  value={draft}
                  onChangeText={setDraft}
                  placeholder={t('aiAssistant.chat.placeholder')}
                  placeholderTextColor={colors.placeholder}
                  multiline
                  maxLength={1200}
                  accessibilityLabel={t('aiAssistant.chat.inputLabel')}
                  style={[
                    styles.input,
                    { textAlign: isRTL ? 'right' : 'left', writingDirection: isRTL ? 'rtl' : 'ltr' },
                  ]}
                />
              </View>
              <IconButton
                icon="send"
                size="lg"
                active={canSend}
                disabled={!canSend}
                accessibilityLabel={t('aiAssistant.chat.send')}
                onPress={handleSend}
              />
            </Row>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  headerPad: {
    paddingHorizontal: spacing.lg,
  },
  messagesContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.huge,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  messageWrapper: {
    marginBottom: spacing.md,
  },
  userMessageWrapper: {},
  bubble: {
    maxWidth: '86%',
    borderRadius: radius.xl,
    padding: spacing.md,
    gap: spacing.xs,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: radius.sm,
  },
  aiBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: radius.sm,
  },
  aiLabelRow: {
    alignItems: 'center',
    gap: spacing.xxs,
    marginBottom: spacing.xs,
  },
  aiLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.bold,
    color: colors.primary,
  },
  markdownBlock: {
    gap: spacing.xxs,
  },
  markdownSpace: {
    height: spacing.xs,
  },
  markdownRow: {
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  markdownBullet: {
    width: spacing.md,
    textAlign: 'center',
  },
  messageText: {
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
  },
  messageBulletText: {
    flex: 1,
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
  },
  userMessageText: {
    color: colors.white,
  },
  aiMessageText: {
    color: colors.text,
  },
  messageMetaRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  messageTime: {
    fontSize: typography.size.xs,
    color: colors.placeholder,
  },
  userMessageTime: {
    color: 'rgba(255,255,255,0.72)',
  },
  messageActions: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  messageActionText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.primary,
  },
  typingCardWrapper: {
    alignSelf: 'flex-start',
    maxWidth: 320,
    marginBottom: spacing.md,
  },
  typingCard: {
    gap: spacing.xs,
  },
  typingRow: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  typingDots: {
    alignItems: 'center',
    gap: spacing.xxs,
  },
  typingDot: {
    width: spacing.xs,
    height: spacing.xs,
    borderRadius: spacing.xs / 2,
    backgroundColor: colors.primary,
  },
  typingText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
  streamingText: {
    fontSize: typography.size.xs,
    color: colors.subtitle,
  },
  inputShell: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  inputToolbar: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  inputWrapper: {
    flex: 1,
    minHeight: 48,
    maxHeight: 132,
    borderRadius: radius.xl,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  input: {
    minHeight: 46,
    maxHeight: 128,
    paddingVertical: spacing.sm,
    fontSize: typography.size.base,
    lineHeight: typography.lineHeight.base,
    color: colors.text,
  },
});
