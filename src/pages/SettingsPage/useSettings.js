import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAxios } from "@/lib/axios";
import { useSystemUploadRollback } from "@/hooks/useSystemUploadRollback";
import {
  SETTINGS_FIELD_KEYS,
  SETTINGS_UPLOAD_CATEGORIES,
  buildSettingsFormValues,
} from "./schema";

export function useSettings() {
  const api = useAxios();
  const queryClient = useQueryClient();
  const { trackUpload, rollbackUploads, commitUploads } = useSystemUploadRollback(api);
  const [uploadState, setUploadState] = useState({});
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const {
    data: settings,
    isLoading: settingsIsLoading,
    isError: settingsIsError,
    error: settingsError,
    refetch: refetchSettings,
  } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data } = await api.get("/settings");
      if (!data?.success) throw new Error(data?.message || "تعذر تحميل الإعدادات");
      return data.data;
    },
    // In-progress edits must never be silently overwritten by a background
    // refetch (e.g. tab refocus) while the admin is mid-form.
    refetchOnWindowFocus: false,
  });

  const settingsMap = (settings ?? []).reduce((acc, setting) => {
    acc[setting.key] = setting.value;
    return acc;
  }, {});

  const { register, control, handleSubmit, setValue, getValues, formState } = useForm({
    values: buildSettingsFormValues(settingsMap),
  });

  const { mutateAsync: patchSetting } = useMutation({
    mutationFn: async ({ key, value }) => {
      const { data } = await api.patch(`/settings/${key}`, { value });
      if (!data?.success) throw new Error(data?.message || `تعذر حفظ الإعداد "${key}"`);
      return data.data;
    },
  });

  const { mutateAsync: uploadSettingsFile } = useMutation({
    mutationFn: async ({ file, category }) => {
      const body = new FormData();
      body.append("file", file);
      body.append("category", category);
      const { data } = await api.post("/uploads", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (!data?.success) throw new Error(data?.message || "فشل رفع الملف");
      return data.data;
    },
  });

  const onSubmitApplicationSettings = handleSubmit(async (formValues) => {
    const changedKeys = SETTINGS_FIELD_KEYS.filter(
      (key) => JSON.stringify(settingsMap[key] ?? null) !== JSON.stringify(formValues[key] ?? null)
    );

    if (changedKeys.length === 0) {
      toast.info("لا توجد تغييرات لحفظها");
      return;
    }

    setIsSavingSettings(true);
    const savedMediaKeys = [];
    try {
      const mediaKeys = changedKeys.filter((key) => SETTINGS_UPLOAD_CATEGORIES[key]);
      const nonMediaKeys = changedKeys.filter((key) => !SETTINGS_UPLOAD_CATEGORIES[key]);

      for (const key of [...nonMediaKeys, ...mediaKeys]) {
        await patchSetting({ key, value: formValues[key] });
        if (SETTINGS_UPLOAD_CATEGORIES[key]) savedMediaKeys.push(key);
      }

      await commitUploads({
        selected: mediaKeys.map((key) => formValues[key]).filter(Boolean),
        previous: mediaKeys.map((key) => settingsMap[key]).filter(Boolean),
      });
      await queryClient.invalidateQueries({ queryKey: ["settings"] });
      toast.success("تم حفظ الإعدادات بنجاح");
    } catch (submitError) {
      try {
        await commitUploads({
          selected: savedMediaKeys.map((key) => getValues(key)).filter(Boolean),
          previous: savedMediaKeys.map((key) => settingsMap[key]).filter(Boolean),
        });
      } catch {
        await rollbackUploads().catch(() => undefined);
      }
      toast.error(submitError.message);
    } finally {
      setIsSavingSettings(false);
    }
  });

  const uploadFile = async (field, file) => {
    if (!file) return;
    const category = SETTINGS_UPLOAD_CATEGORIES[field];
    if (!category) {
      toast.error("فئة الملف غير مدعومة");
      return;
    }
    setUploadState((previous) => ({ ...previous, [field]: true }));
    try {
      const uploaded = await uploadSettingsFile({ file, category });
      trackUpload(uploaded, () => {
        setValue(field, settingsMap[field] ?? null, { shouldDirty: true });
      });
      setValue(field, uploaded, { shouldDirty: true });
    } catch (uploadError) {
      toast.error(uploadError.message);
    } finally {
      setUploadState((previous) => ({ ...previous, [field]: false }));
    }
  };

  const removeFile = (field) => setValue(field, null, { shouldDirty: true });

  useEffect(() => {
    if (!formState.isDirty) return undefined;
    const warnBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [formState.isDirty]);

  return {
    settingsIsLoading,
    settingsIsError,
    settingsError,
    refetchSettings,
    settingsIsEmpty: !settingsIsLoading && !settingsIsError && (settings ?? []).length === 0,

    register,
    control,
    errors: formState.errors,
    isDirty: formState.isDirty,
    onSubmitApplicationSettings,
    isSavingSettings,

    uploadFile,
    removeFile,
    uploadState,
  };
}
