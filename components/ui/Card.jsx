import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing } from '../../theme';

export default function Card({ children, onPress, style, padded = true, elevated = true, ...rest }) {
  const cardStyle = [
    styles.base,
    padded && styles.padded,
    elevated && shadows.md,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
        {...rest}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={cardStyle} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  padded: {
    padding: spacing.md,
  },
  pressed: {
    opacity: 0.9,
  },
});
