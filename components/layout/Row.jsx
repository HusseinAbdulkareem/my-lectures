import { View } from 'react-native';
import { useLanguage } from '../../hooks/useLanguage';

/**
 * Direction-aware replacement for a `flexDirection: 'row'` View.
 * Renders as row-reverse when the active language is RTL, so children
 * (icon+label, title+action, avatar+greeting, etc.) automatically appear in
 * the correct logical order without any screen writing `isRTL` itself.
 *
 * Not every horizontal layout should use this — sequences with an inherent
 * fixed direction (digit/OTP boxes, horizontal media carousels) intentionally
 * stay plain `View`s; see OtpInput and the Home dashboard's horizontal lists.
 */
export default function Row({ style, ...rest }) {
  const { isRTL } = useLanguage();

  return <View style={[{ flexDirection: isRTL ? 'row-reverse' : 'row' }, style]} {...rest} />;
}
