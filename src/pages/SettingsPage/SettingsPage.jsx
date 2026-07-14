import PageHeader from "@/components/PageHeader";
import { useSettings } from "./useSettings";
import ApplicationSettingsSection from "@/features/settings/components/ApplicationSettingsSection";

export default function SettingsPage() {
  const {
    settingsIsLoading,
    settingsIsError,
    settingsError,
    refetchSettings,
    settingsIsEmpty,
    register,
    control,
    errors,
    isDirty,
    onSubmitApplicationSettings,
    isSavingSettings,
    uploadFile,
    removeFile,
    uploadState,
  } = useSettings();

  return (
    <div className="space-y-4">
      <PageHeader title="الإعدادات" />
      <ApplicationSettingsSection
        isLoading={settingsIsLoading}
        isError={settingsIsError}
        error={settingsError}
        onRetry={refetchSettings}
        isEmpty={settingsIsEmpty}
        canEdit
        register={register}
        control={control}
        errors={errors}
        isDirty={isDirty}
        isSubmitting={isSavingSettings}
        onSubmit={onSubmitApplicationSettings}
        uploadFile={uploadFile}
        removeFile={removeFile}
        uploadState={uploadState}
      />
    </div>
  );
}
