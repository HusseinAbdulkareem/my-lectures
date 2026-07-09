import { useEffect, useMemo, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/layout/Screen';
import Header from '../components/layout/Header';
import EmptyState from '../components/layout/EmptyState';
import Row from '../components/layout/Row';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import BottomSheet from '../components/ui/BottomSheet';
import Button from '../components/ui/Button';
import Chip from '../components/ui/Chip';
import SearchInput from '../components/ui/SearchInput';
import Skeleton from '../components/ui/Skeleton';
import Text from '../components/ui/Text';
import FadeSlideIn from '../components/ui/FadeSlideIn';
import { useLanguage } from '../hooks/useLanguage';
import useProgressStore from '../store/progressStore';
import notificationService from '../services/notificationService';
import { colors, radius, shadows, spacing, typography } from '../theme';

const CATEGORIES = ['all', 'lecture', 'quiz', 'subscription', 'announcement'];

const TONE_META = {
  info: {
    icon: 'information-circle-outline',
    color: colors.primary,
    bg: colors.primaryLight,
    variant: 'primary',
  },
  success: {
    icon: 'checkmark-circle-outline',
    color: colors.success,
    bg: colors.successLight,
    variant: 'success',
  },
  warning: {
    icon: 'warning-outline',
    color: colors.warning,
    bg: colors.warningLight,
    variant: 'warning',
  },
  danger: {
    icon: 'alert-circle-outline',
    color: colors.danger,
    bg: colors.dangerLight,
    variant: 'danger',
  },
};

function resolveNotificationText(t, notification, field) {
  const directValue = notification[field];
  if (directValue) return directValue;
  const key = notification[`${field}Key`];
  return key ? t(`notificationsPage.mock.${key}`) : '';
}

function formatNotificationDate(value) {
  return new Date(value).toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function NotificationCard({ notification, onPress, onMarkRead, onDelete, width }) {
  const { t } = useLanguage();
  const tone = TONE_META[notification.tone] ?? TONE_META.info;
  const title = resolveNotificationText(t, notification, 'title');
  const message = resolveNotificationText(t, notification, 'message');

  return (
    <FadeSlideIn>
      <Card
        onPress={onPress}
        style={[styles.notificationCard, !notification.read && styles.unreadCard, { width }]}
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        <Row style={styles.notificationTopRow}>
          <View style={[styles.notificationIcon, { backgroundColor: tone.bg }]}>
            <Ionicons name={tone.icon} size={22} color={tone.color} />
          </View>
          <View style={styles.notificationContent}>
            <Row style={styles.titleRow}>
              <Text style={styles.notificationTitle} numberOfLines={1}>
                {title}
              </Text>
              {!notification.read && <View style={styles.unreadDot} />}
            </Row>
            <Text style={styles.notificationMessage} numberOfLines={2}>
              {message}
            </Text>
          </View>
        </Row>

        <Row style={styles.metaRow}>
          <Row style={styles.badgesRow}>
            <Badge label={t(`notificationsPage.categories.${notification.type}`)} variant={tone.variant} />
            <Badge
              label={notification.read ? t('notificationsPage.read') : t('notificationsPage.unread')}
              variant={notification.read ? 'neutral' : 'secondary'}
            />
          </Row>
          <Text style={styles.dateText}>{formatNotificationDate(notification.createdAt)}</Text>
        </Row>

        <Row style={styles.actionsRow}>
          {!notification.read && (
            <Button
              title={t('notificationsPage.markRead')}
              size="sm"
              variant="ghost"
              fullWidth={false}
              onPress={onMarkRead}
            />
          )}
          <Button
            title={t('notificationsPage.delete')}
            size="sm"
            variant="ghost"
            fullWidth={false}
            onPress={onDelete}
          />
        </Row>
      </Card>
    </FadeSlideIn>
  );
}

export default function NotificationsScreen() {
  const { t } = useLanguage();
  const { width } = useWindowDimensions();
  const initializeNotifications = useProgressStore((state) => state.initializeNotifications);
  const storedNotifications = useProgressStore((state) => state.notifications);
  const readNotificationIds = useProgressStore((state) => state.readNotificationIds);
  const deletedNotificationIds = useProgressStore((state) => state.deletedNotificationIds);
  const markNotificationRead = useProgressStore((state) => state.markNotificationRead);
  const markAllNotificationsRead = useProgressStore((state) => state.markAllNotificationsRead);
  const deleteNotification = useProgressStore((state) => state.deleteNotification);

  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedNotification, setSelectedNotification] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadNotifications() {
      setIsLoading(true);
      const result = await notificationService.getNotifications();
      if (!isMounted) return;
      initializeNotifications(result);
      setIsLoading(false);
    }

    loadNotifications();

    return () => {
      isMounted = false;
    };
  }, [initializeNotifications]);

  const notifications = useMemo(
    () =>
      storedNotifications
        .filter((notification) => !deletedNotificationIds.includes(notification.id))
        .map((notification) => ({
          ...notification,
          read: notification.read || readNotificationIds.includes(notification.id),
        })),
    [storedNotifications, readNotificationIds, deletedNotificationIds]
  );

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notifications.filter((notification) => {
      const title = resolveNotificationText(t, notification, 'title').toLowerCase();
      const message = resolveNotificationText(t, notification, 'message').toLowerCase();
      const matchesCategory = category === 'all' || notification.type === category;
      const matchesQuery = !q || title.includes(q) || message.includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [notifications, query, category, t]);

  const columns = width >= 820 ? 2 : 1;
  const contentWidth = Math.min(width, 760) - spacing.lg * 2;
  const cardWidth = columns === 2 ? (contentWidth - spacing.md) / 2 : contentWidth;

  const handleMarkRead = async (notificationId) => {
    await notificationService.markAsRead(notificationId);
    markNotificationRead(notificationId);
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllAsRead(notifications.map((notification) => notification.id));
    markAllNotificationsRead();
  };

  const handleDelete = async (notificationId) => {
    await notificationService.deleteNotification(notificationId);
    deleteNotification(notificationId);
    if (selectedNotification?.id === notificationId) {
      setSelectedNotification(null);
    }
  };

  const handleOpenDetails = (notification) => {
    setSelectedNotification(notification);
    if (!notification.read) {
      handleMarkRead(notification.id);
    }
  };

  const selectedTone = selectedNotification ? TONE_META[selectedNotification.tone] ?? TONE_META.info : TONE_META.info;

  if (isLoading) {
    return (
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Skeleton height={28} width={180} style={styles.sectionGap} />
          <Skeleton height={48} radius={radius.md} style={styles.sectionGap} />
          <Skeleton height={44} radius={radius.pill} style={styles.sectionGap} />
          <Skeleton height={150} radius={radius.xl} style={styles.sectionGap} />
          <Skeleton height={150} radius={radius.xl} />
        </View>
      </Screen>
    );
  }

  return (
    <>
      <Screen scroll contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Header
            title={t('notificationsPage.title')}
            subtitle={t('notificationsPage.subtitle')}
            showBack
            right={
              unreadCount > 0 && (
                <Pressable
                  onPress={handleMarkAllRead}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={t('notificationsPage.markAllRead')}
                  style={styles.markAllButton}
                >
                  <Row style={styles.markAllRow}>
                    <Ionicons name="checkmark-done-outline" size={18} color={colors.primary} />
                    <Text style={styles.markAllText}>{t('notificationsPage.markAllRead')}</Text>
                  </Row>
                </Pressable>
              )
            }
          />

          <FadeSlideIn delay={30} style={styles.sectionGap}>
            <SearchInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('notificationsPage.searchPlaceholder')}
              onSubmitEditing={() => Keyboard.dismiss()}
            />
          </FadeSlideIn>

          <FadeSlideIn delay={60} style={styles.sectionGap}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersRow}>
              {CATEGORIES.map((item) => (
                <Chip
                  key={item}
                  label={t(`notificationsPage.categories.${item}`)}
                  selected={category === item}
                  onPress={() => setCategory(item)}
                />
              ))}
            </ScrollView>
          </FadeSlideIn>

          {filteredNotifications.length === 0 ? (
            <EmptyState
              icon="notifications-outline"
              title={notifications.length === 0 ? t('notificationsPage.emptyTitle') : t('notificationsPage.searchEmptyTitle')}
              subtitle={notifications.length === 0 ? t('notificationsPage.emptySubtitle') : t('notificationsPage.searchEmptySubtitle')}
            />
          ) : (
            <View style={styles.notificationsGrid}>
              {filteredNotifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  width={cardWidth}
                  onPress={() => handleOpenDetails(notification)}
                  onMarkRead={() => handleMarkRead(notification.id)}
                  onDelete={() => handleDelete(notification.id)}
                />
              ))}
            </View>
          )}
        </View>
      </Screen>

      <BottomSheet visible={Boolean(selectedNotification)} onClose={() => setSelectedNotification(null)}>
        {selectedNotification && (
          <View style={styles.sheetContent}>
            <View style={[styles.sheetIcon, { backgroundColor: selectedTone.bg }]}>
              <Ionicons name={selectedTone.icon} size={26} color={selectedTone.color} />
            </View>
            <Text style={styles.sheetEyebrow}>{t('notificationsPage.details')}</Text>
            <Text style={styles.sheetTitle}>{resolveNotificationText(t, selectedNotification, 'title')}</Text>
            <Text style={styles.sheetMessage}>{resolveNotificationText(t, selectedNotification, 'message')}</Text>
            <Row style={styles.sheetMetaRow}>
              <Badge label={t(`notificationsPage.categories.${selectedNotification.type}`)} variant={selectedTone.variant} />
              <Text style={styles.dateText}>{formatNotificationDate(selectedNotification.createdAt)}</Text>
            </Row>
            <Row style={styles.sheetActionsRow}>
              <Button
                title={t('notificationsPage.delete')}
                variant="outline"
                fullWidth={false}
                onPress={() => handleDelete(selectedNotification.id)}
                style={styles.sheetAction}
              />
              <Button
                title={t('notificationsPage.close')}
                fullWidth={false}
                onPress={() => setSelectedNotification(null)}
                style={styles.sheetAction}
              />
            </Row>
          </View>
        )}
      </BottomSheet>
    </>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
  },
  content: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  sectionGap: {
    marginBottom: spacing.xl,
  },
  markAllButton: {
    minHeight: 40,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
  },
  markAllRow: {
    alignItems: 'center',
    gap: spacing.xxs,
  },
  markAllText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.primary,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingRight: spacing.xs,
  },
  notificationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  notificationCard: {
    gap: spacing.sm,
  },
  unreadCard: {
    borderColor: colors.primary,
    ...shadows.md,
  },
  notificationTopRow: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  notificationIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationContent: {
    flex: 1,
  },
  titleRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  notificationTitle: {
    flex: 1,
    fontSize: typography.size.base,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
  notificationMessage: {
    marginTop: spacing.xxs,
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    color: colors.subtitle,
  },
  unreadDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: colors.primary,
  },
  metaRow: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  badgesRow: {
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
  dateText: {
    fontSize: typography.size.xs,
    color: colors.placeholder,
  },
  actionsRow: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
    paddingTop: spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  sheetContent: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  sheetIcon: {
    width: 58,
    height: 58,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetEyebrow: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.primary,
    textAlign: 'center',
  },
  sheetTitle: {
    fontSize: typography.size.lg,
    lineHeight: typography.lineHeight.lg,
    fontWeight: typography.weight.bold,
    color: colors.text,
    textAlign: 'center',
  },
  sheetMessage: {
    fontSize: typography.size.sm,
    lineHeight: typography.lineHeight.sm,
    color: colors.subtitle,
    textAlign: 'center',
  },
  sheetMetaRow: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  sheetActionsRow: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  sheetAction: {
    flex: 1,
    minHeight: 46,
  },
});
