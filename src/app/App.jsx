import { useContext, lazy, useEffect } from "react";
import Layout from "@/components/layout/Layout";
import { Context } from "@/hooks/Context";
import Login from "@/pages/Login/Login";
import { Route, Routes, Navigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { canAccessDashboard } from "@/lib/permissions";

const SessionExpired = lazy(() => import("@/pages/SessionExpired/SessionExpired"));
const AccessDenied = lazy(() => import("@/pages/AccessDenied/AccessDenied"));

function App() {
  const { token, userToken, removeToken, removeUserToken } = useContext(Context);
  const queryClient = useQueryClient();
  const hasDashboardAccess = token && canAccessDashboard(userToken);

  useEffect(() => {
    if (token && userToken && !canAccessDashboard(userToken)) {
      queryClient.clear();
      removeToken();
      removeUserToken();
    }
  }, [token, userToken, queryClient, removeToken, removeUserToken]);

  return (
    <Routes>
      <Route path="/403" element={<AccessDenied />} />
      {hasDashboardAccess ? (
        <Route path="/*" element={<Layout />} />
      ) : token ? (
        <Route path="*" element={<Navigate to="/403" replace />} />
      ) : (
        <>
          <Route path="/login" element={<Login />} />
          <Route path="/session-expired" element={<SessionExpired />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      )}
    </Routes>
  );
}

export default App;
