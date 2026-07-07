import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Text from './Text';
import Row from '../layout/Row';
import { useLanguage } from '../../hooks/useLanguage';
import { colors, radius, spacing, typography } from '../../theme';

export default function ProgressBar({
  progress = 0,
  height = 8,
  color = colors.primary,
  trackColor = colors.border,
  showLabel = false,
  label,
}) {
  const { t } = useLanguage();
  const clamped = Math.max(0, Math.min(1, progress));
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(clamped, { duration: 500 });
  }, [clamped]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <View style={styles.wrapper}>
      {(showLabel || label) && (
        <Row style={styles.labelRow}>
          <Text style={styles.labelText}>{label ?? t('common.progress')}</Text>
          <Text style={styles.percentText}>{Math.round(clamped * 100)}%</Text>
        </Row>
      )}
      <View style={[styles.track, { height, backgroundColor: trackColor, borderRadius: height / 2 }]}>
        <Animated.View
          style={[
            styles.fill,
            animatedStyle,
            { backgroundColor: color, borderRadius: height / 2 },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  labelRow: {
    justifyContent: 'space-between',
    marginBottom: spacing.xxs,
  },
  labelText: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
  },
  percentText: {
    fontSize: typography.size.sm,
    fontWeight: typography.weight.semibold,
    color: colors.text,
  },
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
