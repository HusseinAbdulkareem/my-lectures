import { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors, radius, spacing, typography } from '../../theme';

function OtpBox({ digit, isFocused, hasError, inputRef, onChangeText, onKeyPress, onFocus, onBlur }) {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (digit) {
      scale.value = withSequence(withTiming(1.08, { duration: 100 }), withTiming(1, { duration: 120 }));
    }
  }, [digit]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.box,
        isFocused && styles.boxFocused,
        hasError && styles.boxError,
        animatedStyle,
      ]}
    >
      <TextInput
        ref={inputRef}
        value={digit}
        onChangeText={onChangeText}
        onKeyPress={onKeyPress}
        onFocus={onFocus}
        onBlur={onBlur}
        keyboardType="number-pad"
        maxLength={1}
        style={styles.input}
        textAlign="center"
        selectTextOnFocus
        accessibilityLabel={`digit-${digit ? 'filled' : 'empty'}`}
      />
    </Animated.View>
  );
}

export default function OtpInput({ length = 6, value = '', onChange, error = false, autoFocus = true }) {
  const digits = Array.from({ length }, (_, index) => value[index] ?? '');
  const inputRefs = useRef([]);
  const [focusedIndex, setFocusedIndex] = useState(autoFocus ? 0 : -1);

  const setDigit = (index, digit) => {
    const nextDigits = [...digits];
    nextDigits[index] = digit;
    const nextValue = nextDigits.join('');
    onChange?.(nextValue);

    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index, event) => {
    if (event.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.row}>
      {digits.map((digit, index) => (
        <OtpBox
          key={index}
          digit={digit}
          isFocused={focusedIndex === index}
          hasError={error}
          inputRef={(node) => {
            inputRefs.current[index] = node;
          }}
          onChangeText={(text) => setDigit(index, text.replace(/[^0-9]/g, '').slice(-1))}
          onKeyPress={(event) => handleKeyPress(index, event)}
          onFocus={() => setFocusedIndex(index)}
          onBlur={() => setFocusedIndex(-1)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  box: {
    width: 48,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxFocused: {
    borderColor: colors.primary,
  },
  boxError: {
    borderColor: colors.danger,
  },
  input: {
    width: '100%',
    height: '100%',
    fontSize: typography.size.xl,
    fontWeight: typography.weight.bold,
    color: colors.text,
  },
});
