import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Text from './Text';
import Row from '../layout/Row';
import IconButton from './IconButton';
import FadeSlideIn from './FadeSlideIn';
import { useLanguage } from '../../hooks/useLanguage';
import { colors, radius, shadows, spacing, typography } from '../../theme';

export default function MiniPlayer({
  title,
  icon,
  color,
  isPlaying,
  onTogglePlay,
  progress = 0,
  onPress,
  onClose,
  style,
}) {
  const { t } = useLanguage();

  return (
    <FadeSlideIn delay={0} duration={250} distance={-36} style={[styles.wrapper, shadows.md, style]}>
      <Pressable onPress={onPress} style={styles.content}>
        <Row style={styles.row}>
          <View style={[styles.thumb, { backgroundColor: `${color ?? colors.primary}22` }]}>
            <Ionicons name={icon ?? 'play-circle-outline'} size={18} color={color ?? colors.primary} />
          </View>

          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>

          <IconButton
            icon={isPlaying ? 'pause' : 'play'}
            size="sm"
            onPress={onTogglePlay}
            accessibilityLabel={t(isPlaying ? 'lectureDetails.player.pause' : 'lectureDetails.player.play')}
          />
          <IconButton icon="close" size="sm" onPress={onClose} accessibilityLabel={t('common.clear')} />
        </Row>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
      </Pressable>
    </FadeSlideIn>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  content: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  row: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  thumb: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  progressFill: {
    height: 3,
    backgroundColor: colors.primary,
  },
});
