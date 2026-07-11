import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import NotificationFormFields from "./NotificationFormFields";
import { getNotificationFormValues, getNotificationPayload, notificationDefaultValues } from "@/pages/NotificationsPage/schema";
export default function EditNotificationModal({ notification, onClose, onSave, isLoading, isSubmitting, stages, subscriptions, users, onUploadImage, getImageLabel, isUploadingImage }) { const form = useForm({ defaultValues: notificationDefaultValues }); useEffect(() => { if (notification) form.reset(getNotificationFormValues(notification)); }, [notification, form]); return <FormDialog open={!!notification} onOpenChange={onClose} title="تعديل الإشعار" onSubmit={form.handleSubmit((values) => onSave(getNotificationPayload(values)))} submitLabel="حفظ التعديلات" isSubmitting={isLoading || isSubmitting}>{isLoading ? <TableSkeleton cols={1} rows={6} /> : <NotificationFormFields register={form.register} control={form.control} watch={form.watch} setValue={form.setValue} errors={form.formState.errors} stages={stages} subscriptions={subscriptions} users={users} onUploadImage={onUploadImage} getImageLabel={getImageLabel} isUploadingImage={isUploadingImage} />}</FormDialog>; }
