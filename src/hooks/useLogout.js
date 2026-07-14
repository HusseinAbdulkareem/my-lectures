import { useCallback, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Context } from "@/hooks/AuthContext";
import { useAxios } from "@/lib/axios";

export function useLogout() {
  const api = useAxios();
  const navigate = useNavigate();
  const { refreshToken, clearSession } = useContext(Context);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = useCallback(async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      if (refreshToken) {
        const { data } = await api.post("/auth/logout", { refreshToken });
        if (!data?.success) throw new Error(data?.message || "تعذر تسجيل الخروج");
      }
    } catch (error) {
      toast.error(error.message || "تعذر إنهاء الجلسة على الخادم");
    } finally {
      clearSession();
      navigate("/login", { replace: true });
      setIsLoggingOut(false);
    }
  }, [api, clearSession, isLoggingOut, navigate, refreshToken]);

  return { logout, isLoggingOut };
}
