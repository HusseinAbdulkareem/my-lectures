import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import LectureFormFields from "./LectureFormFields";
import { getLectureFormValues, getLecturePayload, lectureDefaultValues } from "@/pages/LecturesPage/schema";

export default function EditLectureModal({ lecture, isLoadingLecture, onClose, onSave, isSubmitting, assignments, isLoadingAssignments, getFiles, onUpload, onRemove, onPreview, uploadState }) {
  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm({ defaultValues: lectureDefaultValues });

  useEffect(() => {
    if (lecture) reset(getLectureFormValues(lecture));
  }, [lecture, reset]);

  return (
    <FormDialog open={!!lecture} onOpenChange={onClose} title="تعديل المحاضرة" onSubmit={handleSubmit((values) => onSave(getLecturePayload(values)))} submitLabel="حفظ التعديلات" isSubmitting={isSubmitting || isLoadingLecture} className="h-[min(52rem,calc(100dvh-2rem))] max-w-4xl grid-rows-[auto_minmax(0,1fr)] overflow-hidden">
      {isLoadingLecture ? <TableSkeleton cols={1} rows={6} /> : <LectureFormFields register={register} control={control} watch={watch} setValue={setValue} errors={errors} assignments={assignments} isLoadingAssignments={isLoadingAssignments} getFiles={getFiles} onUpload={onUpload} onRemove={onRemove} onPreview={onPreview} uploadState={uploadState} />}
    </FormDialog>
  );
}
