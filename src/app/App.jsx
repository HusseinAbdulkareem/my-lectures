import { useContext, lazy, useEffect, Suspense } from "react";
import Layout from "@/components/layout/Layout";
import { Context } from "@/hooks/AuthContext";
import Login from "@/pages/Login/Login";
import { Route, Routes, Navigate } from "react-router-dom";
import { canAccessDashboard } from "@/lib/permissions";
import LoadingScreen from "@/components/ui-states/LoadingScreen";
import { useLogout } from "@/hooks/useLogout";

const AccessDenied = lazy(() => import("@/pages/AccessDenied/AccessDenied"));

function App() {
  const { token, userToken } = useContext(Context);
  const { logout } = useLogout();
  const hasDashboardAccess = Boolean(token) && canAccessDashboard(userToken);

  useEffect(() => {
    if (token && userToken && !canAccessDashboard(userToken)) {
      logout();
    }
  }, [token, userToken, logout]);

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route path="/403" element={<AccessDenied />} />
        {hasDashboardAccess ? (
          <>
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="/*" element={<Layout />} />
          </>
        ) : token ? (
          <Route path="*" element={<Navigate to="/403" replace />} />
        ) : (
          <>
            <Route path="/login" element={<Login />} />
            <Route
              path="*"
              element={<Navigate to="/login" replace />}
            />
          </>
        )}
      </Routes>
    </Suspense>
  );
}

export default App;
