import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import SubscriptionFormFields from "./SubscriptionFormFields";
import { getSubscriptionPayload, subscriptionDefaultValues } from "@/pages/SubscriptionsPage/schema";
export default function AddSubscriptionModal({ open, onClose, onAdd, isSubmitting, onUploadImage, getImageLabel, isUploadingImage }) { const form = useForm({ defaultValues: subscriptionDefaultValues }); useEffect(() => { if (open) form.reset(subscriptionDefaultValues); }, [open, form]); return <FormDialog open={open} onOpenChange={onClose} title="إضافة اشتراك جديد" onSubmit={form.handleSubmit((values) => onAdd({ payload: getSubscriptionPayload(values), selectedImage: values.image }))} submitLabel="إضافة" isSubmitting={isSubmitting || isUploadingImage}><SubscriptionFormFields register={form.register} control={form.control} watch={form.watch} setValue={form.setValue} errors={form.formState.errors} onUploadImage={onUploadImage} getImageLabel={getImageLabel} isUploadingImage={isUploadingImage} /></FormDialog>; }
