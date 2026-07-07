import { useState } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Row from '../layout/Row';
import { useLanguage } from '../../hooks/useLanguage';
import { colors, radius, spacing, typography } from '../../theme';

function SearchInput({ value, onChangeText, placeholder, style, inputRef, ...rest }) {
  const { t, isRTL } = useLanguage();
  const [isFocused, setIsFocused] = useState(false);
  const scale = useSharedValue(1);

  const handleFocus = () => {
    setIsFocused(true);
    scale.value = withTiming(1.02, { duration: 150 });
  };

  const handleBlur = () => {
    setIsFocused(false);
    scale.value = withTiming(1, { duration: 150 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[animatedStyle, style]}>
      <Row style={[styles.wrapper, isFocused && styles.wrapperFocused]}>
        <Ionicons name="search-outline" size={18} color={colors.subtitle} />

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder ?? t('subjectsPage.searchPlaceholder')}
          placeholderTextColor={colors.placeholder}
          onFocus={handleFocus}
          onBlur={handleBlur}
          returnKeyType="search"
          accessibilityLabel={placeholder ?? t('subjectsPage.searchPlaceholder')}
          style={[styles.input, { textAlign: isRTL ? 'right' : 'left', writingDirection: isRTL ? 'rtl' : 'ltr' }]}
          {...rest}
        />

        {value?.length > 0 && (
          <Pressable
            onPress={() => onChangeText('')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('common.clear')}
          >
            <Ionicons name="close-circle" size={18} color={colors.subtitle} />
          </Pressable>
        )}
      </Row>
    </Animated.View>
  );
}

export default SearchInput;

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
    minHeight: 48,
  },
  wrapperFocused: {
    borderColor: colors.primary,
  },
  input: {
    flex: 1,
    paddingVertical: spacing.sm,
    fontSize: typography.size.base,
    color: colors.text,
  },
});
