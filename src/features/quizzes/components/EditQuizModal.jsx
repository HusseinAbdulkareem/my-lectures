import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import QuizFormFields from "./QuizFormFields";
import { getQuizFormValues, getQuizPayload, quizDefaultValues } from "@/pages/QuizzesPage/schema";

export default function EditQuizModal({ quiz, onClose, onSave, isLoading, isSubmitting, assignments, isLoadingAssignments, getLecturesForAssignment }) {
  const { register, handleSubmit, control, watch, setValue, reset, formState: { errors } } = useForm({ defaultValues: quizDefaultValues });
  useEffect(() => { if (quiz) reset(getQuizFormValues(quiz)); }, [quiz, reset]);
  return <FormDialog open={!!quiz} onOpenChange={onClose} title="تعديل الاختبار" onSubmit={handleSubmit((values) => onSave(getQuizPayload(values, { startDate: Boolean(quiz.startDate && !values.startDate), endDate: Boolean(quiz.endDate && !values.endDate) })))} submitLabel="حفظ التعديلات" isSubmitting={isSubmitting || isLoading} className="h-[min(52rem,calc(100dvh-2rem))] max-w-4xl grid-rows-[auto_minmax(0,1fr)] overflow-hidden">{isLoading ? <TableSkeleton cols={1} rows={6} /> : <QuizFormFields register={register} control={control} watch={watch} setValue={setValue} errors={errors} assignments={assignments} isLoadingAssignments={isLoadingAssignments} getLecturesForAssignment={getLecturesForAssignment} />}</FormDialog>;
}
