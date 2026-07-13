import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import LectureFormFields from "./LectureFormFields";
import { getLecturePayload, lectureDefaultValues } from "@/pages/LecturesPage/schema";

export default function AddLectureModal({ open, onClose, onAdd, isSubmitting, assignments, isLoadingAssignments, getFiles, onUpload, onRemove, onPreview, uploadState }) {
  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm({ defaultValues: lectureDefaultValues });

  useEffect(() => {
    if (open) reset(lectureDefaultValues);
  }, [open, reset]);

  return (
    <FormDialog open={open} onOpenChange={onClose} title="إضافة محاضرة جديدة" onSubmit={handleSubmit((values) => onAdd(getLecturePayload(values)))} submitLabel="إضافة" isSubmitting={isSubmitting} className="h-[min(52rem,calc(100dvh-2rem))] max-w-4xl grid-rows-[auto_minmax(0,1fr)] overflow-hidden">
      <LectureFormFields register={register} control={control} watch={watch} setValue={setValue} errors={errors} assignments={assignments} isLoadingAssignments={isLoadingAssignments} getFiles={getFiles} onUpload={onUpload} onRemove={onRemove} onPreview={onPreview} uploadState={uploadState} />
    </FormDialog>
  );
}
