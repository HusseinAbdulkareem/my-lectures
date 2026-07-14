import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import NotificationFormFields from "./NotificationFormFields";
import { getNotificationPayload, notificationDefaultValues } from "@/pages/NotificationsPage/schema";
export default function AddNotificationModal({ open, onClose, onAdd, isSubmitting, stages, onUploadImage, getImageLabel, isUploadingImage }) { const form = useForm({ defaultValues: notificationDefaultValues }); useEffect(() => { if (open) form.reset(notificationDefaultValues); }, [open, form]); return <FormDialog open={open} onOpenChange={onClose} title="إضافة إشعار جديد" onSubmit={form.handleSubmit((values) => onAdd({ payload: getNotificationPayload(values), selectedImage: values.image }))} submitLabel="إضافة" isSubmitting={isSubmitting || isUploadingImage}><NotificationFormFields register={form.register} control={form.control} watch={form.watch} setValue={form.setValue} errors={form.formState.errors} stages={stages} onUploadImage={onUploadImage} getImageLabel={getImageLabel} isUploadingImage={isUploadingImage} /></FormDialog>; }
