import { toast } from "sonner";
import PageHeader from "@/components/PageHeader";
import ConfirmDialog from "@/components/ConfirmDialog";
import AppDialog from "@/components/AppDialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useSettings } from "./useSettings";
import ProfileSection from "@/features/settings/components/ProfileSection";
import ChangePasswordSection from "@/features/settings/components/ChangePasswordSection";
import AccountSettingsSection from "@/features/settings/components/AccountSettingsSection";
import NotificationSettingsSection from "@/features/settings/components/NotificationSettingsSection";
import SystemPreferencesSection from "@/features/settings/components/SystemPreferencesSection";
import ApplicationSettingsSection from "@/features/settings/components/ApplicationSettingsSection";

export default function SettingsPage() {
  const {
    activeTab,
    setActiveTab,
    confirmDialog,
    openConfirm,
    closeConfirm,
    previewOpen,
    setPreviewOpen,
    canEditSettings,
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

  const requestDeactivate = () => {
    openConfirm({
      title: "إلغاء تفعيل الحساب",
      description: "سيتم إلغاء تفعيل حسابك ولن تتمكن من تسجيل الدخول حتى تفعيله مجدداً. هل أنت متأكد؟",
      confirmLabel: "إلغاء التفعيل",
      variant: "destructive",
      onConfirm: () => {
        toast.success("تم إلغاء تفعيل الحساب");
        closeConfirm();
      },
    });
  };

  const requestReset = () => {
    openConfirm({
      title: "استعادة الإعدادات الافتراضية",
      description: "سيتم إعادة جميع تفضيلات النظام إلى القيم الافتراضية.",
      confirmLabel: "استعادة",
      variant: "default",
      onConfirm: () => {
        toast.success("تم استعادة الإعدادات الافتراضية");
        closeConfirm();
      },
    });
  };

  return (
    <div className="space-y-4">
      <PageHeader title="الإعدادات" />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto p-1">
          <TabsTrigger value="application">إعدادات التطبيق</TabsTrigger>
          <TabsTrigger value="profile">الملف الشخصي</TabsTrigger>
          <TabsTrigger value="password">كلمة المرور</TabsTrigger>
          <TabsTrigger value="account">الحساب</TabsTrigger>
          <TabsTrigger value="notifications">الإشعارات</TabsTrigger>
          <TabsTrigger value="system">تفضيلات النظام</TabsTrigger>
        </TabsList>

        <TabsContent value="application">
          <ApplicationSettingsSection
            isLoading={settingsIsLoading}
            isError={settingsIsError}
            error={settingsError}
            onRetry={refetchSettings}
            isEmpty={settingsIsEmpty}
            canEdit={canEditSettings}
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
        </TabsContent>
        <TabsContent value="profile">
          <ProfileSection />
        </TabsContent>
        <TabsContent value="password">
          <ChangePasswordSection />
        </TabsContent>
        <TabsContent value="account">
          <AccountSettingsSection onRequestDeactivate={requestDeactivate} />
        </TabsContent>
        <TabsContent value="notifications">
          <NotificationSettingsSection />
        </TabsContent>
        <TabsContent value="system">
          <SystemPreferencesSection
            onRequestPreview={() => setPreviewOpen(true)}
            onRequestReset={requestReset}
          />
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={!!confirmDialog}
        title={confirmDialog?.title}
        description={confirmDialog?.description}
        confirmLabel={confirmDialog?.confirmLabel}
        variant={confirmDialog?.variant}
        onConfirm={confirmDialog?.onConfirm}
        onCancel={closeConfirm}
      />

      <AppDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        title="معاينة المظهر"
        description="هذا مثال مصغر يوضح شكل البطاقات والألوان في المظهر الحالي"
      >
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">إجمالي الطلاب</p>
          <p className="mt-1 text-2xl font-semibold text-foreground">482</p>
          <p className="mt-2 text-xs font-medium text-primary">+8% هذا الشهر</p>
        </div>
      </AppDialog>
    </div>
  );
}
