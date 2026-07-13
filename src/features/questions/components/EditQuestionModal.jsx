import { useEffect } from "react";
import { useForm } from "react-hook-form";
import FormDialog from "@/components/FormDialog";
import TableSkeleton from "@/components/ui-states/TableSkeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import AnswerFields from "./AnswerFields";
import { getQuestionFormValues, getQuestionPayload, questionDefaultValues, questionValidationRules, validateQuestionAnswers } from "@/pages/QuestionsPage/schema";

export default function EditQuestionModal({ question, isLoadingQuestion, onClose, onSave, isSubmitting, quizzes }) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({ defaultValues: questionDefaultValues });

  useEffect(() => {
    if (question) reset(getQuestionFormValues(question));
  }, [question, reset]);

  const submit = (values) => {
    const answerValidation = validateQuestionAnswers(values.answers);
    if (answerValidation !== true) return setError("answers", { message: answerValidation });
    clearErrors("answers");
    onSave(getQuestionPayload(values));
  };

  const quizTitle = quizzes.find((quiz) => quiz._id === watch("quiz"))?.title?.ar;

  return (
    <FormDialog open={!!question} onOpenChange={onClose} title="تعديل السؤال" onSubmit={handleSubmit(submit)} submitLabel="حفظ التعديلات" isSubmitting={isSubmitting || isLoadingQuestion}>
      {isLoadingQuestion ? (
        <TableSkeleton cols={1} rows={6} />
      ) : (
        <>
          <div className="space-y-2">
            <Label>الاختبار</Label>
            <Input value={quizTitle || "-"} disabled />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>السؤال (عربي)</Label>
              <Textarea {...register("text.ar", questionValidationRules["text.ar"])} />
              {errors.text?.ar && <p className="text-xs text-destructive">{errors.text.ar.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>السؤال (إنجليزي)</Label>
              <Textarea dir="ltr" {...register("text.en", questionValidationRules["text.en"])} />
              {errors.text?.en && <p className="text-xs text-destructive">{errors.text.en.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>شرح الإجابة (عربي)</Label>
              <Textarea {...register("explanation.ar")} />
            </div>
            <div className="space-y-2">
              <Label>شرح الإجابة (إنجليزي)</Label>
              <Textarea dir="ltr" {...register("explanation.en")} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>الدرجة</Label>
              <Input type="number" step="0.01" {...register("marks", questionValidationRules.marks)} />
              {errors.marks && <p className="text-xs text-destructive">{errors.marks.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>الترتيب</Label>
              <Input type="number" {...register("order", questionValidationRules.order)} />
            </div>
          </div>

          <AnswerFields control={control} register={register} watch={watch} setValue={setValue} errors={errors} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-md border border-border p-3">
              <Label>ظاهر</Label>
              <Switch checked={watch("isVisible")} onCheckedChange={(value) => setValue("isVisible", value)} />
            </div>
            <div className="flex items-center justify-between rounded-md border border-border p-3">
              <Label>نشط</Label>
              <Switch checked={watch("isActive")} onCheckedChange={(value) => setValue("isActive", value)} />
            </div>
          </div>
        </>
      )}
    </FormDialog>
  );
}
