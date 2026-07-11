import { useEffect } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import FormDialog from "@/components/FormDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { answerValidationRules, getQuestionFormValues, questionDefaultValues, questionValidationRules, validateQuestionAnswers } from "@/pages/QuizzesPage/schema";

export default function QuestionFormModal({ open, question, onClose, onSave, isLoading, isSubmitting }) {
  const { register, handleSubmit, control, reset, setValue, watch, setError, clearErrors, formState: { errors } } = useForm({ defaultValues: questionDefaultValues });
  const { fields, append, remove } = useFieldArray({ control, name: "answers" });
  const answers = watch("answers");

  useEffect(() => { if (open) reset(getQuestionFormValues(question)); }, [open, question, reset]);

  const submit = (values) => {
    const answerValidation = validateQuestionAnswers(values.answers);
    if (answerValidation !== true) return setError("answers", { message: answerValidation });
    clearErrors("answers");
    onSave({ ...values, answers: values.answers.map((answer, index) => ({ ...answer, order: index })) });
  };

  return <FormDialog open={open} onOpenChange={onClose} title={question ? "تعديل السؤال" : "إضافة سؤال"} onSubmit={handleSubmit(submit)} submitLabel="حفظ السؤال" isSubmitting={isSubmitting || isLoading}>
    <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label>السؤال (عربي)</Label><Textarea {...register("text.ar", questionValidationRules["text.ar"])} />{errors.text?.ar && <p className="text-xs text-destructive">{errors.text.ar.message}</p>}</div><div className="space-y-2"><Label>السؤال (إنجليزي)</Label><Textarea dir="ltr" {...register("text.en", questionValidationRules["text.en"])} />{errors.text?.en && <p className="text-xs text-destructive">{errors.text.en.message}</p>}</div></div>
    <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label>شرح الإجابة (عربي)</Label><Textarea {...register("explanation.ar")} /></div><div className="space-y-2"><Label>شرح الإجابة (إنجليزي)</Label><Textarea dir="ltr" {...register("explanation.en")} /></div></div>
    <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label>الدرجة</Label><Input type="number" step="0.01" {...register("marks", questionValidationRules.marks)} />{errors.marks && <p className="text-xs text-destructive">{errors.marks.message}</p>}</div><div className="space-y-2"><Label>الترتيب</Label><Input type="number" {...register("order", questionValidationRules.order)} /></div></div>
    <div className="space-y-3">
      <div className="flex items-center justify-between"><Label>الإجابات</Label><Button type="button" size="sm" variant="outline" onClick={() => append({ text: { ar: "", en: "" }, isCorrect: false, order: fields.length })}><Plus className="h-4 w-4" />إضافة إجابة</Button></div>
      {fields.map((field, index) => <div key={field.id} className="space-y-3 rounded-lg border border-border p-3">
        <div className="grid gap-3 sm:grid-cols-2"><div><Input placeholder="الإجابة بالعربية" {...register(`answers.${index}.text.ar`, answerValidationRules.ar)} />{errors.answers?.[index]?.text?.ar && <p className="mt-1 text-xs text-destructive">{errors.answers[index].text.ar.message}</p>}</div><div><Input dir="ltr" placeholder="English answer" {...register(`answers.${index}.text.en`, answerValidationRules.en)} />{errors.answers?.[index]?.text?.en && <p className="mt-1 text-xs text-destructive">{errors.answers[index].text.en.message}</p>}</div></div>
        <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Switch checked={!!answers?.[index]?.isCorrect} onCheckedChange={() => answers.forEach((_, answerIndex) => setValue(`answers.${answerIndex}.isCorrect`, answerIndex === index))} /><Label>الإجابة الصحيحة</Label></div><Button type="button" variant="ghost" size="icon" disabled={fields.length <= 2} onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button></div>
      </div>)}
      {errors.answers?.message && <p className="text-xs text-destructive">{errors.answers.message}</p>}
    </div>
    <div className="grid gap-3 sm:grid-cols-2"><div className="flex items-center justify-between rounded-md border border-border p-3"><Label>ظاهر</Label><Switch checked={watch("isVisible")} onCheckedChange={(value) => setValue("isVisible", value)} /></div><div className="flex items-center justify-between rounded-md border border-border p-3"><Label>نشط</Label><Switch checked={watch("isActive")} onCheckedChange={(value) => setValue("isActive", value)} /></div></div>
  </FormDialog>;
}
