import { useContext, lazy, useEffect, useRef } from "react";
import Layout from "@/components/layout/Layout";
import { Context } from "@/hooks/Context";
import Login from "@/pages/Login/Login";
import { Route, Routes, Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { canAccessDashboard } from "@/lib/permissions";

const SessionExpired = lazy(() => import("@/pages/SessionExpired/SessionExpired"));
const AccessDenied = lazy(() => import("@/pages/AccessDenied/AccessDenied"));

function App() {
  const { token, userToken, sessionExpired, clearSession } = useContext(Context);
  const queryClient = useQueryClient();
  const hasDashboardAccess = Boolean(token) && canAccessDashboard(userToken);
  const wasAuthenticated = useRef(Boolean(token));

  useEffect(() => {
    if (!token || !userToken) return;

    console.info("[auth] dashboard access check", {
      hasToken: true,
      role: userToken?.role?.name ?? null,
      permissions: userToken?.role?.permissions ?? [],
      allowed: canAccessDashboard(userToken),
    });
  }, [token, userToken]);

  useEffect(() => {
    if (token && userToken && !canAccessDashboard(userToken)) {
      clearSession();
    }
  }, [token, userToken, clearSession]);

  useEffect(() => {
    if (wasAuthenticated.current && !token) queryClient.clear();
    wasAuthenticated.current = Boolean(token);
  }, [token, queryClient]);

  return (
    <Routes>
      <Route path="/403" element={<AccessDenied />} />
      {hasDashboardAccess ? (
        <>
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/session-expired" element={<Navigate to="/" replace />} />
          <Route path="/*" element={<Layout />} />
        </>
      ) : token ? (
        <Route path="*" element={<Navigate to="/403" replace />} />
      ) : (
        <>
          <Route path="/login" element={<Login />} />
          <Route path="/session-expired" element={<SessionExpired />} />
          <Route
            path="*"
            element={<Navigate to={sessionExpired ? "/session-expired" : "/login"} replace />}
          />
        </>
      )}
    </Routes>
  );
}

export default App;
