// import React, { useContext } from "react";
import Layout from "@/components/layout/Layout";
// import { Context } from "@/hooks/Context";
import Login from "@/pages/Login/Login";
// import { useContext } from "react";
import { Route, Routes, Navigate } from "react-router-dom";

function App() {
  // const { token } = useContext(Context);
  const token = true;

  if (!token) {
    return <Login />;
  }
  return (
    <Routes>
      {token ? (
        <Route path="/*" element={<Layout />} />
      ) : (
        <>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      )}
    </Routes>
  );
}

export default App;
