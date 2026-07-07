import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme';

const SIZES = {
  sm: 32,
  md: 40,
  lg: 48,
};

export default function IconButton({
  icon,
  onPress,
  size = 'md',
  iconSize,
  active = false,
  disabled = false,
  variant = 'surface',
  style,
  accessibilityLabel,
}) {
  const dimension = SIZES[size] ?? SIZES.md;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected: active }}
      style={({ pressed }) => [
        styles.base,
        { width: dimension, height: dimension, borderRadius: dimension / 2 },
        variant === 'surface' && styles.surface,
        variant === 'overlay' && styles.overlay,
        active && styles.active,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <Ionicons
        name={icon}
        size={iconSize ?? dimension * 0.5}
        color={active ? colors.white : variant === 'overlay' ? colors.white : colors.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  surface: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  active: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.8,
  },
});
