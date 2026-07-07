import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Text from './Text';
import Row from '../layout/Row';
import IconButton from './IconButton';
import { useLanguage } from '../../hooks/useLanguage';
import { colors, radius, spacing, typography } from '../../theme';

export function formatTime(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds || 0));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

function PlayButton({ isPlaying, onPress, large }) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const size = large ? 72 : 56;

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withTiming(0.92, { duration: 100 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 100 });
        }}
        style={[styles.playButton, { width: size, height: size, borderRadius: size / 2 }]}
        accessibilityRole="button"
      >
        <Ionicons name={isPlaying ? 'pause' : 'play'} size={size * 0.5} color={colors.white} style={!isPlaying && styles.playIconOffset} />
      </Pressable>
    </Animated.View>
  );
}

function PlayerSurface({
  subjectIcon,
  thumbnailColor,
  isPlaying,
  onTogglePlay,
  currentSeconds,
  durationSeconds,
  onSeek,
  speed,
  onCycleSpeed,
  quality,
  onCycleQuality,
  onPipPress,
  onLockOrientationPress,
  isFullscreen,
  onToggleFullscreen,
}) {
  const { t } = useLanguage();
  const [trackWidth, setTrackWidth] = useState(0);
  const progress = durationSeconds > 0 ? currentSeconds / durationSeconds : 0;
  const remainingSeconds = Math.max(0, durationSeconds - currentSeconds);

  const handleSeekPress = (event) => {
    if (!trackWidth) return;
    const ratio = Math.min(1, Math.max(0, event.nativeEvent.locationX / trackWidth));
    onSeek(ratio * durationSeconds);
  };

  return (
    <View style={[styles.surface, isFullscreen && styles.surfaceFullscreen]}>
      <LinearGradient
        colors={[thumbnailColor ?? colors.primary, colors.secondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Ionicons name={subjectIcon ?? 'play-circle-outline'} size={64} color="rgba(255,255,255,0.25)" style={styles.watermark} />

      <Row style={styles.topRow}>
        <View />
        <Row style={styles.topRightControls}>
          <IconButton
            icon="albums-outline"
            variant="overlay"
            size="sm"
            onPress={onPipPress}
            accessibilityLabel={t('lectureDetails.player.pip')}
          />
          <IconButton
            icon="lock-closed-outline"
            variant="overlay"
            size="sm"
            onPress={onLockOrientationPress}
            accessibilityLabel={t('lectureDetails.player.lockOrientation')}
          />
        </Row>
      </Row>

      <View style={styles.centerRow}>
        <PlayButton isPlaying={isPlaying} onPress={onTogglePlay} large />
      </View>

      <View style={styles.bottomOverlay}>
        <View
          style={styles.scrubberTrack}
          onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
        >
          <View style={[styles.scrubberFill, { width: `${progress * 100}%` }]} />
          <View style={[styles.scrubberThumb, { left: `${progress * 100}%` }]} />
          <Pressable style={StyleSheet.absoluteFill} onPress={handleSeekPress} />
        </View>

        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatTime(currentSeconds)}</Text>
          <Text style={styles.timeText}>-{formatTime(remainingSeconds)}</Text>
        </View>

        <Row style={styles.controlsRow}>
          <Pressable onPress={onCycleSpeed} style={styles.pillButton} accessibilityRole="button">
            <Text style={styles.pillButtonText}>{speed}x</Text>
          </Pressable>
          <Pressable onPress={onCycleQuality} style={styles.pillButton} accessibilityRole="button">
            <Text style={styles.pillButtonText}>{quality}</Text>
          </Pressable>
          <IconButton
            icon={isFullscreen ? 'contract-outline' : 'expand-outline'}
            variant="overlay"
            size="sm"
            onPress={onToggleFullscreen}
            accessibilityLabel={t(
              isFullscreen ? 'lectureDetails.player.exitFullscreen' : 'lectureDetails.player.fullscreen'
            )}
          />
        </Row>
      </View>
    </View>
  );
}

export default function VideoPlayer(props) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const insets = useSafeAreaInsets();

  return (
    <>
      <View style={styles.wrapper}>
        <PlayerSurface {...props} isFullscreen={false} onToggleFullscreen={() => setIsFullscreen(true)} />
      </View>

      <Modal
        visible={isFullscreen}
        animationType="fade"
        onRequestClose={() => setIsFullscreen(false)}
        statusBarTranslucent
      >
        <View style={[styles.fullscreenBackdrop, { paddingTop: insets.top }]}>
          <PlayerSurface {...props} isFullscreen onToggleFullscreen={() => setIsFullscreen(false)} />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  surface: {
    flex: 1,
    justifyContent: 'space-between',
    padding: spacing.sm,
  },
  surfaceFullscreen: {
    borderRadius: 0,
  },
  watermark: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginTop: -32,
    marginLeft: -32,
  },
  topRow: {
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  topRightControls: {
    gap: spacing.xs,
  },
  centerRow: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButton: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIconOffset: {
    marginLeft: 3,
  },
  bottomOverlay: {
    gap: spacing.xs,
  },
  scrubberTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
  },
  scrubberFill: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.white,
  },
  scrubberThumb: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.white,
    marginLeft: -6,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: typography.size.xs,
    color: colors.white,
    fontWeight: typography.weight.semibold,
  },
  controlsRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  pillButton: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  pillButtonText: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.semibold,
    color: colors.white,
    textAlign: 'center',
  },
  fullscreenBackdrop: {
    flex: 1,
    backgroundColor: colors.black,
    justifyContent: 'center',
  },
});
