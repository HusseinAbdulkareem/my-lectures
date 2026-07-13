import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import QuizFormFields from "./QuizFormFields";
import { getQuizPayload, quizDefaultValues } from "@/pages/QuizzesPage/schema";

export default function AddQuizModal({ open, onClose, onAdd, isSubmitting, assignments, getLecturesForAssignment }) {
  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm({ defaultValues: quizDefaultValues });
  useEffect(() => { if (open) reset(quizDefaultValues); }, [open, reset]);
  return <FormDialog open={open} onOpenChange={onClose} title="إضافة اختبار جديد" onSubmit={handleSubmit((values) => onAdd(getQuizPayload(values)))} submitLabel="إضافة" isSubmitting={isSubmitting}><QuizFormFields register={register} control={control} watch={watch} setValue={setValue} errors={errors} assignments={assignments} getLecturesForAssignment={getLecturesForAssignment} /></FormDialog>;
}
