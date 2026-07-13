import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import QuizFormFields from "./QuizFormFields";
import { getQuizFormValues, getQuizPayload, quizDefaultValues } from "@/pages/QuizzesPage/schema";

export default function EditQuizModal({ quiz, onClose, onSave, isLoading, isSubmitting, assignments, getLecturesForAssignment }) {
  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm({ defaultValues: quizDefaultValues });
  useEffect(() => { if (quiz) reset(getQuizFormValues(quiz)); }, [quiz, reset]);
  return <FormDialog open={!!quiz} onOpenChange={onClose} title="تعديل الاختبار" onSubmit={handleSubmit((values) => onSave(getQuizPayload(values)))} submitLabel="حفظ التعديلات" isSubmitting={isSubmitting || isLoading}>{isLoading ? <TableSkeleton cols={1} rows={6} /> : <QuizFormFields register={register} control={control} watch={watch} setValue={setValue} errors={errors} assignments={assignments} getLecturesForAssignment={getLecturesForAssignment} />}</FormDialog>;
}
