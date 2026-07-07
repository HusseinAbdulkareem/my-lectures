import { Text as RNText } from 'react-native';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Drop-in replacement for React Native's Text.
 * Defaults to right-aligned/RTL text when the active language is RTL, and
 * left-aligned/LTR otherwise — screens never need to check `isRTL` themselves.
 * Any explicit textAlign/writingDirection passed via `style` still wins,
 * since it is applied after this default in the style array (e.g. centered
 * titles keep working unchanged).
 */
export default function Text({ style, ...rest }) {
  const { isRTL } = useLanguage();

  return (
    <RNText
      style={[
        { textAlign: isRTL ? 'right' : 'left', writingDirection: isRTL ? 'rtl' : 'ltr' },
        style,
      ]}
      {...rest}
    />
  );
}
