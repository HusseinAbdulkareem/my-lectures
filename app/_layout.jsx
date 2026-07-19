import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Stack, usePathname, useGlobalSearchParams } from 'expo-router';
import LanguageProvider from '../components/layout/LanguageProvider';
import useAppStore from '../store/appStore';
import useAuthStore from '../store/authStore';
import { colors } from '../theme';

// Persists the current screen (see store/appStore.js) so app/index.jsx can
// send a reload back to where the user actually was, instead of always
// restarting at Home. Renders nothing — it only observes navigation.
function RouteTracker() {
  const pathname = usePathname();
  const params = useGlobalSearchParams();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;

    const query = new URLSearchParams(
      Object.entries(params).filter(([, value]) => typeof value === 'string')
    ).toString();

    useAppStore.getState().setLastRoute(query ? `${pathname}?${query}` : pathname);
  }, [pathname, params, isAuthenticated]);

  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LanguageProvider>
          <StatusBar style="dark" />
          <RouteTracker />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          />
        </LanguageProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
