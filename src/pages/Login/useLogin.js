import { useState } from "react";

export function useLogin() {
  const [form, setForm] = useState({ email: "", password: "" });

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const submit = (e) => {
    e.preventDefault();
  };

  return { form, updateField, submit };
}
