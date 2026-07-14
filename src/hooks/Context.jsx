import { useCallback, useMemo, useSyncExternalStore } from "react";
import { authStore } from "@/lib/authStore";
import { clearAuthenticatedSession } from "@/lib/session";
import { Context } from "@/hooks/AuthContext";

export const ContextProvider = ({ children }) => {
  const { token, refreshToken, user, sessionExpired } = useSyncExternalStore(
    authStore.subscribe,
    authStore.getSnapshot,
  );

  const setSession = useCallback((session) => authStore.setSession(session), []);
  const clearSession = useCallback((options) => clearAuthenticatedSession(options), []);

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
