import { useContext, lazy } from "react";
import Layout from "@/components/layout/Layout";
import { Context } from "@/hooks/Context";
import Login from "@/pages/Login/Login";
import { Route, Routes, Navigate } from "react-router-dom";

const SessionExpired = lazy(() => import("@/pages/SessionExpired/SessionExpired"));

function App() {
  const { token } = useContext(Context);

  return (
    <Routes>
      {token ? (
        <Route path="/*" element={<Layout />} />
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
