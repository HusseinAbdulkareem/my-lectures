import React, { createContext, useEffect, useState } from "react";
import { AUTH_TOKENS_UPDATED_EVENT, SESSION_EXPIRED_EVENT } from "@/lib/axios";
export const Context = createContext(null);
export const ContextProvider = ({ children }) => {
  const [token, setToken] = useState(
    () => localStorage.getItem("token") || null
  );
  const [userToken, setUserToken] = useState(() => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  });
  const [refreshToken, setRefreshToken] = useState(
    () => localStorage.getItem("refreshToken") || null,
  );

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }

    if (userToken) {
      localStorage.setItem("user", JSON.stringify(userToken));
    } else {
      localStorage.removeItem("user");
    }
    if (refreshToken) {
      localStorage.setItem("refreshToken", refreshToken);
    } else {
      localStorage.removeItem("refreshToken");
    }
  }, [token, userToken, refreshToken]);

  useEffect(() => {
    const updateAuthentication = ({ detail }) => {
      setToken(detail.accessToken);
      setRefreshToken(detail.refreshToken);
      setUserToken(detail.user);
    };
    const clearAuthentication = () => {
      setToken(null);
      setRefreshToken(null);
      setUserToken(null);
    };

    window.addEventListener(AUTH_TOKENS_UPDATED_EVENT, updateAuthentication);
    window.addEventListener(SESSION_EXPIRED_EVENT, clearAuthentication);
    return () => {
      window.removeEventListener(AUTH_TOKENS_UPDATED_EVENT, updateAuthentication);
      window.removeEventListener(SESSION_EXPIRED_EVENT, clearAuthentication);
    };
  }, []);

  const removeToken = () => {
    setToken(null);
    localStorage.removeItem("token");
  };
  const removeUserToken = () => {
    setUserToken(null);
    localStorage.removeItem("user");
  };
  const removeRefreshToken = () => {
    setRefreshToken(null);
    localStorage.removeItem("refreshToken");
  };

  const value = {
    token,
    setToken,
    refreshToken,
    setRefreshToken,
    userToken,
    setUserToken,
    removeToken,
    removeUserToken,
    removeRefreshToken,
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
};
