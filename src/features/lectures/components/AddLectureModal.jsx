import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import LectureFormFields from "./LectureFormFields";
import { getLecturePayload, lectureDefaultValues } from "@/pages/LecturesPage/schema";

export default function AddLectureModal({ open, onClose, onAdd, isSubmitting, stages, subjects, doctors, getFiles, onUpload, onRemove, onPreview, uploadState }) {
  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm({ defaultValues: lectureDefaultValues });

  useEffect(() => {
    if (open) reset(lectureDefaultValues);
  }, [open, reset]);

  return (
    <FormDialog open={open} onOpenChange={onClose} title="إضافة محاضرة جديدة" onSubmit={handleSubmit((values) => onAdd(getLecturePayload(values)))} submitLabel="إضافة" isSubmitting={isSubmitting}>
      <LectureFormFields register={register} control={control} watch={watch} setValue={setValue} errors={errors} stages={stages} subjects={subjects} doctors={doctors} getFiles={getFiles} onUpload={onUpload} onRemove={onRemove} onPreview={onPreview} uploadState={uploadState} />
    </FormDialog>
  );
}
