import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { resetSessionExpiration, useAxios, request } from "@/lib/axios";
import { Context } from "@/hooks/Context";

export function useLogin() {
  const api = useAxios();
  const navigate = useNavigate();
  const { setToken, setRefreshToken, setUserToken } = useContext(Context);

  const [form, setForm] = useState({ email: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const { data } = await request(api, {
        method: "post",
        url: "/auth/login",
        data: form,
      });

      setToken(data.accessToken);
      setRefreshToken(data.refreshToken);
      setUserToken(data.user);
      resetSessionExpiration();
      toast.success("تم تسجيل الدخول بنجاح");
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return { form, updateField, submit, isSubmitting, error };
}
