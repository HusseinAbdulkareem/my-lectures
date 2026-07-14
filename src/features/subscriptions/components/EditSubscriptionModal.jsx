import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import SubscriptionFormFields from "./SubscriptionFormFields";
import { getSubscriptionFormValues, getSubscriptionPayload, subscriptionDefaultValues } from "@/pages/SubscriptionsPage/schema";
export default function EditSubscriptionModal({ subscription, onClose, onSave, isLoading, isSubmitting, onUploadImage, getImageLabel, isUploadingImage }) { const form = useForm({ defaultValues: subscriptionDefaultValues }); useEffect(() => { if (subscription) form.reset(getSubscriptionFormValues(subscription)); }, [subscription, form]); return <FormDialog open={!!subscription} onOpenChange={onClose} title="تعديل الاشتراك" onSubmit={form.handleSubmit((values) => onSave({ payload: getSubscriptionPayload(values, { image: Boolean(subscription.image && !values.image) }), selectedImage: values.image }))} submitLabel="حفظ التعديلات" isSubmitting={isLoading || isSubmitting || isUploadingImage}>{isLoading ? <TableSkeleton cols={1} rows={6} /> : <SubscriptionFormFields register={form.register} control={form.control} watch={form.watch} setValue={form.setValue} errors={form.formState.errors} onUploadImage={onUploadImage} getImageLabel={getImageLabel} isUploadingImage={isUploadingImage} />}</FormDialog>; }
