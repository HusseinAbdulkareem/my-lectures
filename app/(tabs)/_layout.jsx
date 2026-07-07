import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../hooks/useLanguage';
import { colors, typography } from '../../theme';

const ICONS = {
  home: ['home', 'home-outline'],
  subjects: ['book', 'book-outline'],
  quizzes: ['clipboard', 'clipboard-outline'],
  ai: ['sparkles', 'sparkles-outline'],
  leaderboard: ['trophy', 'trophy-outline'],
  profile: ['person', 'person-outline'],
};

function makeIcon(name) {
  const [filled, outline] = ICONS[name];
  return ({ focused, color, size }) => (
    <Ionicons name={focused ? filled : outline} size={size} color={color} />
  );
}

export default function TabsLayout() {
  const { t, isRTL } = useLanguage();

  // The tab bar itself is a plain physical row (its internal RTL mirroring
  // requires a native reload we deliberately avoid — see LanguageProvider).
  // Declaring the screens in reverse order for RTL achieves the same visual
  // result instantly: Home still reads first when scanned right-to-left.
  const screens = [
    { name: 'home', icon: 'home' },
    { name: 'subjects', icon: 'subjects' },
    { name: 'quizzes', icon: 'quizzes' },
    { name: 'ai', icon: 'ai' },
    { name: 'leaderboard', icon: 'leaderboard' },
    { name: 'profile', icon: 'profile' },
  ];
  const orderedScreens = isRTL ? [...screens].reverse() : screens;

  return (
    <Tabs
      initialRouteName="home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.subtitle,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: {
          fontSize: typography.size.xs,
          fontWeight: typography.weight.semibold,
        },
      }}
    >
      {orderedScreens.map((screen) => (
        <Tabs.Screen
          key={screen.name}
          name={screen.name}
          options={{ tabBarLabel: t(`nav.${screen.name}`), tabBarIcon: makeIcon(screen.icon) }}
        />
      ))}
    </Tabs>
  );
}
