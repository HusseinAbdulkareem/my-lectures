import { Pressable, StyleSheet } from 'react-native';
import Text from './Text';
import Row from '../layout/Row';
import { useLanguage } from '../../hooks/useLanguage';
import { colors, radius, spacing, typography } from '../../theme';

export default function LanguageSwitcher() {
  const { language, languages, setLanguage } = useLanguage();

  return (
    <Row style={styles.container}>
      {Object.values(languages).map((item) => {
        const isActive = item.code === language;

        return (
          <Pressable
            key={item.code}
            onPress={() => setLanguage(item.code)}
            style={[styles.option, isActive && styles.optionActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            hitSlop={4}
          >
            <Text style={[styles.label, isActive && styles.labelActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </Row>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxs,
  },
  option: {
    minHeight: 44,
    minWidth: 84,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  optionActive: {
    backgroundColor: colors.primary,
  },
  label: {
    fontSize: typography.size.sm,
    color: colors.subtitle,
    textAlign: 'center',
  },
  labelActive: {
    color: colors.white,
  },
});
