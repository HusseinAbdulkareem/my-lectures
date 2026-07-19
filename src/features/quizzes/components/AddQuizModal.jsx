import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import QuizFormFields from "./QuizFormFields";
import { getQuizPayload, quizDefaultValues } from "@/pages/QuizzesPage/schema";

export default function AddQuizModal({ open, onClose, onAdd, isSubmitting, assignments, isLoadingAssignments, getLecturesForAssignment }) {
  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm({ defaultValues: quizDefaultValues });
  useEffect(() => { if (open) reset(quizDefaultValues); }, [open, reset]);
  return <FormDialog open={open} onOpenChange={onClose} title="إضافة اختبار جديد" onSubmit={handleSubmit((values) => onAdd(getQuizPayload(values)))} submitLabel="إضافة" isSubmitting={isSubmitting} className="h-[min(52rem,calc(100dvh-2rem))] max-w-4xl grid-rows-[auto_minmax(0,1fr)] overflow-hidden"><QuizFormFields register={register} control={control} watch={watch} setValue={setValue} errors={errors} assignments={assignments} isLoadingAssignments={isLoadingAssignments} getLecturesForAssignment={getLecturesForAssignment} /></FormDialog>;
}
