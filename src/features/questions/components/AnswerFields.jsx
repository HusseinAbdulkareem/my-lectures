import { useFieldArray } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { answerValidationRules } from "@/pages/QuestionsPage/schema";

export default function AnswerFields({ control, register, watch, setValue, errors }) {
  const { fields, append, remove } = useFieldArray({ control, name: "answers" });
  const answers = watch("answers");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>الإجابات</Label>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => append({ text: { ar: "", en: "" }, isCorrect: false, order: fields.length })}
        >
          <Plus className="h-4 w-4" />
          إضافة إجابة
        </Button>
      </div>

      {fields.map((field, index) => (
        <div key={field.id} className="space-y-3 rounded-lg border border-border p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Input placeholder="الإجابة بالعربية" {...register(`answers.${index}.text.ar`, answerValidationRules.ar)} />
              {errors.answers?.[index]?.text?.ar && (
                <p className="mt-1 text-xs text-destructive">{errors.answers[index].text.ar.message}</p>
              )}
            </div>
            <div>
              <Input dir="ltr" placeholder="English answer" {...register(`answers.${index}.text.en`, answerValidationRules.en)} />
              {errors.answers?.[index]?.text?.en && (
                <p className="mt-1 text-xs text-destructive">{errors.answers[index].text.en.message}</p>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Switch
                checked={!!answers?.[index]?.isCorrect}
                onCheckedChange={() =>
                  answers.forEach((_, answerIndex) => setValue(`answers.${answerIndex}.isCorrect`, answerIndex === index))
                }
              />
              <Label>الإجابة الصحيحة</Label>
            </div>
            <Button type="button" variant="ghost" size="icon" disabled={fields.length <= 2} onClick={() => remove(index)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      ))}

      {errors.answers?.message && <p className="text-xs text-destructive">{errors.answers.message}</p>}
    </div>
  );
}
