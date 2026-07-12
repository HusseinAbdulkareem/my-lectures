import { createContext, useCallback, useMemo, useSyncExternalStore } from "react";
import { authStore } from "@/lib/authStore";

export const Context = createContext(null);

export const ContextProvider = ({ children }) => {
  const { token, refreshToken, user, sessionExpired } = useSyncExternalStore(
    authStore.subscribe,
    authStore.getSnapshot,
  );

  const setSession = useCallback((session) => authStore.setSession(session), []);
  const clearSession = useCallback(() => authStore.clear(), []);

  const value = useMemo(
    () => ({
      token,
      refreshToken,
      userToken: user,
      sessionExpired,
      setSession,
      clearSession,
    }),
    [token, refreshToken, user, sessionExpired, setSession, clearSession],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
};
