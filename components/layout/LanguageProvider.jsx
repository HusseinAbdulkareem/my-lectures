import { useEffect } from 'react';
import { I18nManager, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Updates from 'expo-updates';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../../locales';
import useLanguageStore from '../../store/languageStore';

// Marks "a reload was already triggered for an RTL direction change and is
// pending". Comparing I18nManager.isRTL across a reload is not reliable in
// every environment (it does not always reflect the freshly-forced value
// once execution resumes), so a self-owned, explicitly-cleared flag is used
// instead to guarantee the reload can only ever fire once per direction
// change, never in a loop.
const RTL_RELOAD_PENDING_KEY = 'medacademy.rtlReloadPending';

export default function LanguageProvider({ children }) {
  const language = useLanguageStore((state) => state.language);
  const hydrate = useLanguageStore((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    let isCancelled = false;

    async function syncRTLDirection() {
      // Step 1: were we the process that just relaunched to apply an RTL
      // change? If so, consume the flag and stop — do not re-check or
      // reload again on this launch, no matter what I18nManager.isRTL
      // currently reports.
      let pending;
      try {
        pending = await SecureStore.getItemAsync(RTL_RELOAD_PENDING_KEY);
      } catch (error) {
        pending = null;
      }
      if (isCancelled) return;

      if (pending) {
        try {
          await SecureStore.deleteItemAsync(RTL_RELOAD_PENDING_KEY);
        } catch (error) {
          // Ignore — worst case the flag is cleared on the next launch.
        }
        return;
      }

      // Step 2: no pending reload — evaluate whether the active language
      // actually requires a direction change.
      const isRTL = (LANGUAGES[language] ?? LANGUAGES[DEFAULT_LANGUAGE]).isRTL;
      if (I18nManager.isRTL === isRTL) return;

      I18nManager.allowRTL(isRTL);
      I18nManager.forceRTL(isRTL);

      // Per React Native's own I18nManager docs, forceRTL/allowRTL only take
      // full effect "on the next application start" — the already-mounted
      // native view tree keeps its original layout direction until the app
      // restarts. iOS re-applies the new direction to the live view tree
      // without a restart, so no reload is triggered here for iOS (keeps
      // iOS behavior exactly as before). Android has no such live
      // re-application, so we trigger the one Expo-official mechanism for
      // restarting a managed-workflow app: expo-updates' reloadAsync().
      if (Platform.OS === 'android' && Updates.isEnabled) {
        try {
          // Persist BEFORE reloading so the flag is guaranteed to exist on
          // the next launch even if the process dies mid-reload.
          await SecureStore.setItemAsync(RTL_RELOAD_PENDING_KEY, '1');
        } catch (error) {
          return;
        }
        if (isCancelled) return;

        Updates.reloadAsync().catch(() => {
          // The reload never actually happened (e.g. unsupported in this
          // build) — clear the flag so it doesn't wrongly suppress a real
          // future direction change.
          SecureStore.deleteItemAsync(RTL_RELOAD_PENDING_KEY).catch(() => {});
        });
      }
    }

    syncRTLDirection();

    return () => {
      isCancelled = true;
    };
  }, [language]);

  return children;
}
